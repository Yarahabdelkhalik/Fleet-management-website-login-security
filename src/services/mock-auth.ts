import { mockLogin } from "@/mocks/auth";
import type { AuthResult, AuthService, User } from "@/services/auth";

// MOCK IMPLEMENTATION — Swap with `.NET` Auth API adapter when ready.
// Intentionally keeps state in memory only (no browser storage persistence).
let currentUser: User | null = null;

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
    return {
      success: true,
      user: { ...currentUser },
    };
  },

  async logout(): Promise<void> {
    currentUser = null;
  },

  async getCurrentUser(): Promise<User | null> {
    return currentUser ? { ...currentUser } : null;
  },
};
