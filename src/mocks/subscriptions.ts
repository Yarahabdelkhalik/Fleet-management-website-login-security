// MOCK LAYER — Replace with .NET Subscription API integration
// ---------------------------------------------------------------------------
// Entitlement payloads match the planned .NET contract (PRD Section 6.2) so
// real API responses map into the Services Portal with zero UI changes.
// ---------------------------------------------------------------------------

import { SERVICE_CATALOG, type ServiceId } from "@/config/services";

export interface SubscriptionEntitlement {
  serviceId: ServiceId;
  isActive: boolean;
}

export interface UserSubscription {
  userId: string;
  plan: string;
  subscriptions: SubscriptionEntitlement[];
}

const MIN_SUBSCRIPTION_DELAY_MS = 400;
const MAX_SUBSCRIPTION_DELAY_MS = 600;

function buildEntitlements(activeIds: ReadonlySet<ServiceId>): SubscriptionEntitlement[] {
  return SERVICE_CATALOG.map((service) => ({
    serviceId: service.id,
    isActive: activeIds.has(service.id),
  }));
}

const ALL_SERVICE_IDS = new Set<ServiceId>(SERVICE_CATALOG.map((service) => service.id));
const DEMO_ACTIVE_SERVICE_IDS = new Set<ServiceId>(["gps", "fuel", "driver", "cameras"]);

/**
 * Predefined per-user subscription entitlements:
 * - usr_001 (admin): All 8 services active
 * - usr_002 (demo):  Only gps, fuel, driver, and cameras active; remaining 4 locked
 */
export const MOCK_SUBSCRIPTIONS: Readonly<Record<string, UserSubscription>> = {
  usr_001: {
    userId: "usr_001",
    plan: "Enterprise Full Suite",
    subscriptions: buildEntitlements(ALL_SERVICE_IDS),
  },
  usr_002: {
    userId: "usr_002",
    plan: "Core Operations",
    subscriptions: buildEntitlements(DEMO_ACTIVE_SERVICE_IDS),
  },
};

function simulateNetworkDelay(minMs: number, maxMs: number): Promise<void> {
  const duration = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
  return new Promise((resolve) => {
    setTimeout(resolve, duration);
  });
}

/**
 * Simulates a GET /api/subscriptions/{userId} request returning the user's
 * service entitlements. Returns all services inactive for unrecognized users.
 */
export async function mockGetSubscriptions(userId: string): Promise<UserSubscription> {
  await simulateNetworkDelay(MIN_SUBSCRIPTION_DELAY_MS, MAX_SUBSCRIPTION_DELAY_MS);

  const record = MOCK_SUBSCRIPTIONS[userId];
  if (!record) {
    return {
      userId,
      plan: "None",
      subscriptions: buildEntitlements(new Set<ServiceId>()),
    };
  }

  return {
    userId: record.userId,
    plan: record.plan,
    subscriptions: record.subscriptions.map((entry) => ({ ...entry })),
  };
}
