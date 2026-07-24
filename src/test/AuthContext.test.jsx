import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act, renderHook } from "@testing-library/react";
import { AuthProvider, useAuth } from "../context/AuthContext";

// ── helpers ────────────────────────────────────────────────────

function ErrorCatcher() {
  try {
    useAuth();
    return null;
  } catch (e) {
    return <div data-testid="err">{e.message}</div>;
  }
}

// ── tests ──────────────────────────────────────────────────────

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // 1 ───────────────────────────────────────────────────────────
  it("renders children inside AuthProvider", () => {
    render(
      <AuthProvider>
        <span data-testid="kid">found-me</span>
      </AuthProvider>
    );
    expect(screen.getByTestId("kid")).toHaveTextContent("found-me");
  });

  // 2 ───────────────────────────────────────────────────────────
  it("useAuth throws error when used outside AuthProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorCatcher />);
    expect(screen.getByTestId("err")).toHaveTextContent(
      "useAuth must be used within AuthProvider"
    );
    spy.mockRestore();
  });

  // ── register ─────────────────────────────────────────────────

  describe("register", () => {
    // 3 ─────────────────────────────────────────────────────────
    it("creates a new user and returns session", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      let regResult;
      await act(async () => {
        regResult = await result.current.register({
          name: "Alice",
          email: "alice@test.com",
          password: "secret123",
        });
      });

      expect(regResult.ok).toBe(true);
      expect(regResult.user).toMatchObject({
        name: "Alice",
        email: "alice@test.com",
        plan: "starter",
      });
      expect(result.current.user.email).toBe("alice@test.com");
    });

    // 4 ─────────────────────────────────────────────────────────
    it("rejects duplicate email", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.register({
          name: "A", email: "dup@test.com", password: "abcdef",
        });
      });

      let regResult;
      await act(async () => {
        regResult = await result.current.register({
          name: "B", email: "dup@test.com", password: "ghijkl",
        });
      });

      expect(regResult.ok).toBe(false);
      expect(regResult.error).toMatch(/already exists/i);
    });

    // 5 ─────────────────────────────────────────────────────────
    it("rejects short password (< 6 chars)", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      let regResult;
      await act(async () => {
        regResult = await result.current.register({
          name: "X", email: "x@test.com", password: "12345",
        });
      });

      expect(regResult.ok).toBe(false);
      expect(regResult.error).toMatch(/at least 6/i);
    });
  });

  // ── login ────────────────────────────────────────────────────

  describe("login", () => {
    // 6 ─────────────────────────────────────────────────────────
    it("returns session with correct credentials", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.register({
          name: "Bob", email: "bob@test.com", password: "correct",
        });
        await result.current.logout();
      });

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "bob@test.com", password: "correct",
        });
      });

      expect(loginResult.ok).toBe(true);
      expect(loginResult.user).toMatchObject({
        name: "Bob",
        email: "bob@test.com",
      });
    });

    // 7 ─────────────────────────────────────────────────────────
    it("returns error with wrong password", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.register({
          name: "C", email: "c@test.com", password: "rightpw",
        });
        await result.current.logout();
      });

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "c@test.com", password: "wrongpw",
        });
      });

      expect(loginResult.ok).toBe(false);
      expect(loginResult.error).toMatch(/invalid email or password/i);
    });

    // 8 ─────────────────────────────────────────────────────────
    it("creates demo session for unknown email (fallback)", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "rando@demo.com", password: "abcdef",
        });
      });

      expect(loginResult.ok).toBe(true);
      expect(loginResult.user.email).toBe("rando@demo.com");
      expect(loginResult.user.plan).toBe("professional");
      expect(loginResult.user.id).toMatch(/^demo-/);
    });

    // 9 ─────────────────────────────────────────────────────────
    it("gives staff tier for staff@crucible.dev (demo fallback)", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "staff@crucible.dev", password: "abcdef",
        });
      });

      expect(loginResult.ok).toBe(true);
      expect(loginResult.user.plan).toBe("staff");
    });

    // 10 ────────────────────────────────────────────────────────
    it("gives enterprise tier for enterprise@crucible.dev (demo fallback)", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "enterprise@crucible.dev", password: "abcdef",
        });
      });

      expect(loginResult.ok).toBe(true);
      expect(loginResult.user.plan).toBe("enterprise");
    });

    // 11 ────────────────────────────────────────────────────────
    it("gives basic tier for basic@crucible.dev (demo fallback)", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "basic@crucible.dev", password: "abcdef",
        });
      });

      expect(loginResult.ok).toBe(true);
      expect(loginResult.user.plan).toBe("basic");
    });
  });

  // ── logout ───────────────────────────────────────────────────

  describe("logout", () => {
    // 12 ────────────────────────────────────────────────────────
    it("clears the stored user", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.register({
          name: "D", email: "d@test.com", password: "abcdef",
        });
      });

      // After registration, a user should be stored
      expect(result.current.user).not.toBeNull();

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.user).toBeNull();
    });
  });

  // ── password storage ─────────────────────────────────────────

  describe("password storage", () => {
    // 13 ────────────────────────────────────────────────────────
    it("stores hashed passwords (not plaintext) in localStorage", async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      const plaintext = "s3cret!";
      await act(async () => {
        await result.current.register({
          name: "Eve", email: "eve@test.com", password: plaintext,
        });
      });

      // Find the users store key (value is a JSON array)
      const usersKey = Object.keys(localStorage).find((k) => {
        try {
          return Array.isArray(JSON.parse(localStorage.getItem(k)));
        } catch {
          return false;
        }
      });

      expect(usersKey).toBeTruthy();
      const users = JSON.parse(localStorage.getItem(usersKey));
      expect(users).toHaveLength(1);
      const record = users[0];

      // Plaintext must never be stored
      expect(record.passwordHash).not.toBe(plaintext);
      expect(record).not.toHaveProperty("password");

      // Should have a salt and a hash
      expect(record.passwordSalt).toBeTruthy();
      // SHA-256 hex hash is 64 chars
      expect(record.passwordHash).toMatch(/^[0-9a-f]{64}$/);
    });
  });
});