import { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react'

const STORAGE_KEY = 'crucible_auth_user'
const USERS_KEY = 'crucible_auth_users'

// Corrupted / legacy keys seen on older builds (ellipsis truncation)
const LEGACY_USER_KEYS = ['crucib…user', 'crucib\u2026user']
const LEGACY_USERS_KEYS = ['crucib…sers', 'crucib\u2026sers']

const AuthContext = createContext(null)

/** Canonical tier IDs: basic | pro | enterprise | staff */
export function normalizePlan(plan) {
  if (!plan) return 'basic'
  if (plan === 'starter') return 'basic'
  if (plan === 'professional') return 'pro'
  return plan
}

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

function readJsonKey(primary, legacyKeys = []) {
  try {
    const primaryRaw = localStorage.getItem(primary)
    if (primaryRaw) return JSON.parse(primaryRaw)
    for (const key of legacyKeys) {
      const raw = localStorage.getItem(key)
      if (raw) {
        const parsed = JSON.parse(raw)
        localStorage.setItem(primary, raw)
        localStorage.removeItem(key)
        return parsed
      }
    }
  } catch {
    /* ignore */
  }
  return null
}

function loadUser() {
  const user = readJsonKey(STORAGE_KEY, LEGACY_USER_KEYS)
  if (!user) return null
  return { ...user, plan: normalizePlan(user.plan) }
}

function loadUsers() {
  const users = readJsonKey(USERS_KEY, LEGACY_USERS_KEYS)
  if (!Array.isArray(users)) return []
  return users.map((u) => ({ ...u, plan: normalizePlan(u.plan) }))
}

function resolveDemoTier(email) {
  const map = {
    'staff@crucible.dev': 'staff',
    'enterprise@crucible.dev': 'enterprise',
    'pro@crucible.dev': 'pro',
    'basic@crucible.dev': 'basic',
  }
  return map[email] || 'pro'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadUser())

  // One-shot migration of legacy keys + plan aliases on mount
  useEffect(() => {
    const migrated = loadUser()
    const users = loadUsers()
    if (users.length) {
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    }
    if (migrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
      setUser(migrated)
    }
  }, [])

  const persistUser = useCallback((next) => {
    if (next) {
      const normalized = { ...next, plan: normalizePlan(next.plan) }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
      setUser(normalized)
    } else {
      localStorage.removeItem(STORAGE_KEY)
      setUser(null)
    }
  }, [])

  const register = useCallback(async ({ name, email, password, plan = 'basic' }) => {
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
      plan: normalizePlan(plan),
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
        plan: normalizePlan(match.plan),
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
      const next = { ...prev, plan: normalizePlan(plan) }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      const users = loadUsers().map((u) =>
        u.email === prev.email ? { ...u, plan: next.plan } : u,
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
