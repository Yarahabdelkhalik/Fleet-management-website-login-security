"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { mergeServicesWithEntitlements, type ResolvedService } from "@/config/services";
import { useAuth } from "@/providers/AuthProvider";
import type { ServiceEntitlement } from "@/services/subscriptions";
import { subscriptionService } from "@/services/mock-subscriptions";
// When .NET Subscriptions API is ready, swap to:
// import { subscriptionService } from "@/services/dotnet-subscriptions";

export interface SubscriptionContextValue {
  subscriptions: ServiceEntitlement[];
  plan: string | null;
  isLoaded: boolean;
  isLoading: boolean;
  isServiceActive: (serviceId: string) => boolean;
  resolvedServices: ResolvedService[];
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

/**
 * Provides entitlement state derived from the authenticated user's subscription payload.
 * Fetches entitlements automatically via `subscriptionService` whenever `AuthProvider.user` changes.
 */
export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<ServiceEntitlement[]>([]);
  const [plan, setPlan] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setSubscriptions([]);
      setPlan(null);
      setIsLoaded(false);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoaded(false);
    setIsLoading(true);

    subscriptionService
      .getEntitlements(user.id)
      .then((result) => {
        if (cancelled) return;
        setSubscriptions(result.subscriptions);
        setPlan(result.plan);
        setIsLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setSubscriptions([]);
        setPlan(null);
        setIsLoaded(true);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const resolvedServices = useMemo(
    () => mergeServicesWithEntitlements(subscriptions),
    [subscriptions]
  );

  const activeLookup = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const service of resolvedServices) {
      map.set(service.id, service.isSubscribed);
      map.set(service.slug, service.isSubscribed);
    }
    return map;
  }, [resolvedServices]);

  const isServiceActive = useCallback(
    (serviceId: string): boolean => activeLookup.get(serviceId) ?? false,
    [activeLookup]
  );

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      subscriptions,
      plan,
      isLoaded,
      isLoading,
      isServiceActive,
      resolvedServices,
    }),
    [subscriptions, plan, isLoaded, isLoading, isServiceActive, resolvedServices]
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error("useSubscription must be used inside SubscriptionProvider");
  }
  return ctx;
}
