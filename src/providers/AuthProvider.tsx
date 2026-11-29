"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/routes";
import {
  ACTIVITY_THROTTLE_MS,
  AUTH_BROADCAST_CHANNEL,
  AUTH_LOGOUT_EVENT_KEY,
  IDLE_TIMEOUT_MS,
} from "@/lib/security";
import type { User } from "@/services/auth";
import { authService } from "@/services/mock-auth";
// When .NET Auth API is ready, swap to:
// import { authService } from "@/services/dotnet-auth";

export type LogoutReason = "manual" | "session_expired";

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
  logout: () => Promise<void>;
}

interface CrossTabAuthMessage {
  type: "logout";
  reason: LogoutReason;
  at: number;
  senderId: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function broadcastLogout(reason: LogoutReason, senderId: string): void {
  if (typeof window === "undefined") return;

  const payload: CrossTabAuthMessage = {
    type: "logout",
    reason,
    at: Date.now(),
    senderId,
  };

  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
      channel.postMessage(payload);
      channel.close();
    } catch {
      // Ignore BroadcastChannel errors in restricted contexts
    }
  }

  // Fallback for browsers without BroadcastChannel support: write only a
  // non-sensitive logout signal timestamp (never credentials or user PII).
  try {
    window.localStorage.setItem(AUTH_LOGOUT_EVENT_KEY, JSON.stringify(payload));
    window.localStorage.removeItem(AUTH_LOGOUT_EVENT_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Authentication state provider with:
 * - Integrity-checked sessionStorage persistence across page refreshes
 * - Automatic idle & absolute session timeout enforcement
 * - Cross-tab logout synchronization via BroadcastChannel + storage fallback
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tabIdRef = useRef<string>(`tab_${Math.random().toString(36).slice(2, 10)}`);
  const lastActivityTouchRef = useRef<number>(0);
  const timeoutIdRef = useRef<number | null>(null);
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const performLogout = useCallback(
    async (reason: LogoutReason, shouldBroadcast: boolean): Promise<void> => {
      if (timeoutIdRef.current !== null) {
        window.clearTimeout(timeoutIdRef.current);
        timeoutIdRef.current = null;
      }

      await authService.logout();
      setUser(null);

      if (shouldBroadcast) {
        broadcastLogout(reason, tabIdRef.current);
      }

      const target =
        reason === "session_expired"
          ? `${ROUTES.LOGIN}?reason=session_expired`
          : ROUTES.LOGIN;
      router.replace(target);
    },
    [router]
  );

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

  // Cross-tab logout synchronization (BroadcastChannel + storage event fallback).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleIncomingMessage = (msg: CrossTabAuthMessage | null) => {
      if (!msg || msg.type !== "logout" || msg.senderId === tabIdRef.current) return;
      if (userRef.current !== null) {
        void performLogout(msg.reason, false);
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
        channel.onmessage = (event: MessageEvent<CrossTabAuthMessage>) => {
          handleIncomingMessage(event.data);
        };
      } catch {
        channel = null;
      }
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_LOGOUT_EVENT_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as CrossTabAuthMessage;
        handleIncomingMessage(parsed);
      } catch {
        // Ignore malformed messages
      }
    };

    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      if (channel) {
        channel.close();
      }
    };
  }, [performLogout]);

  // Idle & absolute session timeout monitor when authenticated.
  useEffect(() => {
    if (!user || typeof window === "undefined") return;

    let cancelled = false;

    const clearScheduledExpiry = () => {
      if (timeoutIdRef.current !== null) {
        window.clearTimeout(timeoutIdRef.current);
        timeoutIdRef.current = null;
      }
    };

    const scheduleNextCheck = async () => {
      clearScheduledExpiry();
      const bounds = await authService.getSessionBounds?.();
      if (cancelled) return;

      if (!bounds) {
        void performLogout("session_expired", true);
        return;
      }

      const nextExpiryAt = Math.min(bounds.idleExpiresAt, bounds.absoluteExpiresAt);
      const remainingMs = nextExpiryAt - Date.now();

      if (remainingMs <= 0) {
        void performLogout("session_expired", true);
        return;
      }

      // Clamp setTimeout delay to 2^31 - 1 safe upper bound
      const safeDelay = Math.min(remainingMs, IDLE_TIMEOUT_MS);
      timeoutIdRef.current = window.setTimeout(() => {
        void scheduleNextCheck();
      }, safeDelay);
    };

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastActivityTouchRef.current < ACTIVITY_THROTTLE_MS) {
        return;
      }
      lastActivityTouchRef.current = now;
      void authService.touchSession?.().then((bounds) => {
        if (cancelled) return;
        if (!bounds) {
          void performLogout("session_expired", true);
        } else {
          void scheduleNextCheck();
        }
      });
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void authService.getCurrentUser().then((activeUser) => {
          if (cancelled) return;
          if (!activeUser) {
            void performLogout("session_expired", true);
          } else {
            void scheduleNextCheck();
          }
        });
      }
    };

    lastActivityTouchRef.current = Date.now();
    void scheduleNextCheck();

    const activityEvents: ReadonlyArray<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    for (const evt of activityEvents) {
      window.addEventListener(evt, recordActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("focus", onVisibilityOrFocus);

    return () => {
      cancelled = true;
      clearScheduledExpiry();
      for (const evt of activityEvents) {
        window.removeEventListener(evt, recordActivity);
      }
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("focus", onVisibilityOrFocus);
    };
  }, [user, performLogout]);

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

  const logout = useCallback(async (): Promise<void> => {
    await performLogout("manual", true);
  }, [performLogout]);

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
