import { createContext, useContext, useMemo, useState, useCallback } from 'react'

const STORAGE_KEY = 'crucib…user'
const USERS_KEY = 'crucib…sers'

const AuthContext = createContext(null)

// Browser-native password hashing via Web Crypto API (SHA-256 with salt)
async function hashPassword(password, salt) {
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function verifyPassword(password, storedHash, storedSalt) {
  const computed = await hashPassword(password, storedSalt)
  return computed === storedHash
}

function generateSalt() {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('')
}

function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function resolveDemoTier(email) {
  const map = {
    'staff@crucible.dev': 'staff',
    'enterprise@crucible.dev': 'enterprise',
    'pro@crucible.dev': 'professional',
    'basic@crucible.dev': 'basic',
  }
  return map[email] || 'professional'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadUser())

  const persistUser = useCallback((next) => {
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
    setUser(next)
  }, [])

  const register = useCallback(async ({ name, email, password, plan = 'starter' }) => {
    const users = loadUsers()
    const normalized = email.trim().toLowerCase()
    if (users.some((u) => u.email === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' }
    }
    const salt = generateSalt()
    const hash = await hashPassword(password, salt)
    const record = {
      id: `user-${Date.now()}`,
      name: name.trim() || normalized.split('@')[0],
      email: normalized,
      passwordHash: hash,
      passwordSalt: salt,
      plan,
      createdAt: new Date().toISOString(),
    }
    users.push(record)
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    const session = {
      id: record.id,
      name: record.name,
      email: record.email,
      plan: record.plan,
    }
    persistUser(session)
    return { ok: true, user: session }
  }, [persistUser])

  const login = useCallback(async ({ email, password }) => {
    const users = loadUsers()
    const normalized = email.trim().toLowerCase()
    const match = users.find((u) => u.email === normalized)
    if (match) {
      const valid = await verifyPassword(password, match.passwordHash, match.passwordSalt)
      if (!valid) {
        return { ok: false, error: 'Invalid email or password.' }
      }
      const session = {
        id: match.id,
        name: match.name,
        email: match.email,
        plan: match.plan,
      }
      persistUser(session)
      return { ok: true, user: session }
    }
    // Demo fallback: any email with 6+ char password creates a demo session
    if (password.length >= 6) {
      const demoPlan = resolveDemoTier(normalized)
      const session = {
        id: `demo-${Date.now()}`,
        name: normalized.split('@')[0] || 'Developer',
        email: normalized,
        plan: demoPlan,
      }
      persistUser(session)
      return { ok: true, user: session }
    }
    return { ok: false, error: 'Invalid email or password.' }
  }, [persistUser])

  const logout = useCallback(() => {
    persistUser(null)
  }, [persistUser])

  const setPlan = useCallback((plan) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, plan }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      const users = loadUsers().map((u) =>
        u.email === prev.email ? { ...u, plan } : u,
      )
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      setPlan,
    }),
    [user, login, register, logout, setPlan],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
