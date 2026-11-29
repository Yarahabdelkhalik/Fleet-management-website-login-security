import { mockLogin } from "@/mocks/auth";
import type { AuthResult, AuthService, User } from "@/services/auth";

// MOCK IMPLEMENTATION — Swap with `.NET` Auth API adapter when ready.
const AUTH_STORAGE_KEY = "awa_fleet_auth_user";

let currentUser: User | null = null;

function isValidUser(value: unknown): value is User {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.email === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.company === "string" &&
    typeof candidate.role === "string"
  );
}

function readStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user: User | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser modes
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

    currentUser = { ...response.user };
    writeStoredUser(currentUser);
    return {
      success: true,
      user: { ...currentUser },
    };
  },

  async logout(): Promise<void> {
    currentUser = null;
    writeStoredUser(null);
  },

  async getCurrentUser(): Promise<User | null> {
    if (!currentUser) {
      currentUser = readStoredUser();
    }
    return currentUser ? { ...currentUser } : null;
  },
};
