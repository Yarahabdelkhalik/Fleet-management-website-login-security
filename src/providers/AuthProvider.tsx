"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/routes";
import type { User } from "@/services/auth";
import { authService } from "@/services/mock-auth";
// When .NET Auth API is ready, swap to:
// import { authService } from "@/services/dotnet-auth";

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginOutcome {
  success: boolean;
  error?: string;
}

export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<LoginOutcome>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Authentication state provider with session persistence across page refreshes.
 * Delegates auth requests to `authService` (`src/services/auth.ts` contract).
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restore persisted user session on mount so refreshing protected pages stays signed in.
  useEffect(() => {
    let cancelled = false;

    authService
      .getCurrentUser()
      .then((restoredUser) => {
        if (!cancelled) {
          setUser(restoredUser);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsHydrating(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<LoginOutcome> => {
    setIsSubmitting(true);
    try {
      const response = await authService.login(email, password);
      if (!response.success || !response.user) {
        return { success: false, error: response.error };
      }

      setUser(response.user);
      return { success: true };
    } catch {
      return { success: false, error: "Unable to sign in right now. Please try again." };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(() => {
    void authService.logout();
    setUser(null);
    router.replace(ROUTES.LOGIN);
  }, [router]);

  const isLoading = isHydrating || isSubmitting;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
