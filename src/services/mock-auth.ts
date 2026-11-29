import { mockLogin } from "@/mocks/auth";
import {
  ABSOLUTE_SESSION_TTL_MS,
  AUTH_COOKIE_NAME,
  computeSessionIntegrity,
  generateSessionId,
  IDLE_TIMEOUT_MS,
  LEGACY_AUTH_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  timingSafeEqual,
} from "@/lib/security";
import type { AuthResult, AuthService, SessionBounds, User } from "@/services/auth";

// MOCK IMPLEMENTATION — Swap with `.NET` Auth API adapter when ready.

interface StoredSession {
  version: 1;
  sessionId: string;
  user: User;
  issuedAt: number;
  lastActivityAt: number;
  expiresAt: number;
  integrity: string;
}

let currentSession: StoredSession | null = null;

function isValidUser(value: unknown): value is User {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.email === "string" &&
    candidate.email.length > 0 &&
    typeof candidate.name === "string" &&
    typeof candidate.company === "string" &&
    typeof candidate.role === "string"
  );
}

function isValidStoredSessionShape(value: unknown): value is StoredSession {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    typeof candidate.sessionId === "string" &&
    candidate.sessionId.length >= 8 &&
    isValidUser(candidate.user) &&
    typeof candidate.issuedAt === "number" &&
    Number.isFinite(candidate.issuedAt) &&
    typeof candidate.lastActivityAt === "number" &&
    Number.isFinite(candidate.lastActivityAt) &&
    typeof candidate.expiresAt === "number" &&
    Number.isFinite(candidate.expiresAt) &&
    typeof candidate.integrity === "string" &&
    candidate.integrity.length === 64
  );
}

function buildCanonicalPayload(session: Omit<StoredSession, "integrity">): string {
  return JSON.stringify([
    session.version,
    session.sessionId,
    session.user.id,
    session.user.email,
    session.user.name,
    session.user.company,
    session.user.role,
    session.issuedAt,
    session.lastActivityAt,
    session.expiresAt,
  ]);
}

function isSessionExpired(session: StoredSession, now: number = Date.now()): boolean {
  if (now >= session.expiresAt) return true;
  if (now - session.lastActivityAt >= IDLE_TIMEOUT_MS) return true;
  if (session.issuedAt > now + 60_000) return true;
  return false;
}

function toSessionBounds(session: StoredSession): SessionBounds {
  return {
    issuedAt: session.issuedAt,
    lastActivityAt: session.lastActivityAt,
    idleExpiresAt: session.lastActivityAt + IDLE_TIMEOUT_MS,
    absoluteExpiresAt: session.expiresAt,
  };
}

function clearLegacyLocalStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browser modes
  }
}

function setSessionIndicatorCookie(session: StoredSession | null): void {
  if (typeof document === "undefined") return;
  const secureFlag =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";

  if (!session) {
    document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${secureFlag}`;
    return;
  }

  const remainingSeconds = Math.max(
    1,
    Math.floor(
      (Math.min(session.expiresAt, session.lastActivityAt + IDLE_TIMEOUT_MS) - Date.now()) / 1000
    )
  );
  // Store only an opaque non-PII session indicator for server middleware checks
  const token = `${session.sessionId}.${session.expiresAt}`;
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${remainingSeconds}; SameSite=Lax${secureFlag}`;
}

function writeStoredSession(session: StoredSession | null): void {
  clearLegacyLocalStorage();
  setSessionIndicatorCookie(session);

  if (typeof window === "undefined") return;
  try {
    if (session) {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser modes
  }
}

async function signSession(
  unsigned: Omit<StoredSession, "integrity">
): Promise<StoredSession> {
  const integrity = await computeSessionIntegrity(buildCanonicalPayload(unsigned));
  return { ...unsigned, integrity };
}

async function readAndVerifyStoredSession(): Promise<StoredSession | null> {
  clearLegacyLocalStorage();
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      setSessionIndicatorCookie(null);
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidStoredSessionShape(parsed)) {
      writeStoredSession(null);
      return null;
    }

    const expectedIntegrity = await computeSessionIntegrity(
      buildCanonicalPayload({
        version: parsed.version,
        sessionId: parsed.sessionId,
        user: parsed.user,
        issuedAt: parsed.issuedAt,
        lastActivityAt: parsed.lastActivityAt,
        expiresAt: parsed.expiresAt,
      })
    );

    if (!timingSafeEqual(parsed.integrity, expectedIntegrity) || isSessionExpired(parsed)) {
      writeStoredSession(null);
      return null;
    }

    setSessionIndicatorCookie(parsed);
    return parsed;
  } catch {
    writeStoredSession(null);
    return null;
  }
}

export const authService: AuthService = {
  async login(email: string, password: string): Promise<AuthResult> {
    const response = await mockLogin(email, password);
    if ("error" in response) {
      return {
        success: false,
        error: response.error,
      };
    }

    const now = Date.now();
    const session = await signSession({
      version: 1,
      sessionId: generateSessionId(),
      user: { ...response.user },
      issuedAt: now,
      lastActivityAt: now,
      expiresAt: now + ABSOLUTE_SESSION_TTL_MS,
    });

    currentSession = session;
    writeStoredSession(session);

    return {
      success: true,
      user: { ...session.user },
    };
  },

  async logout(): Promise<void> {
    currentSession = null;
    writeStoredSession(null);
  },

  async getCurrentUser(): Promise<User | null> {
    if (currentSession && !isSessionExpired(currentSession)) {
      setSessionIndicatorCookie(currentSession);
      return { ...currentSession.user };
    }

    currentSession = await readAndVerifyStoredSession();
    return currentSession ? { ...currentSession.user } : null;
  },

  async touchSession(): Promise<SessionBounds | null> {
    const active = currentSession ?? (await readAndVerifyStoredSession());
    if (!active || isSessionExpired(active)) {
      currentSession = null;
      writeStoredSession(null);
      return null;
    }

    const now = Date.now();
    const refreshed = await signSession({
      version: 1,
      sessionId: active.sessionId,
      user: { ...active.user },
      issuedAt: active.issuedAt,
      lastActivityAt: now,
      expiresAt: active.expiresAt,
    });

    currentSession = refreshed;
    writeStoredSession(refreshed);
    return toSessionBounds(refreshed);
  },

  async getSessionBounds(): Promise<SessionBounds | null> {
    const active = currentSession ?? (await readAndVerifyStoredSession());
    if (!active || isSessionExpired(active)) {
      currentSession = null;
      writeStoredSession(null);
      return null;
    }
    return toSessionBounds(active);
  },
};
