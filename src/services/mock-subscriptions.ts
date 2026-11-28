import { mockGetSubscriptions } from "@/mocks/subscriptions";
import type {
  SubscriptionService,
  UserEntitlements,
} from "@/services/subscriptions";

// MOCK IMPLEMENTATION — Swap with `.NET` Subscriptions API adapter when ready.
export const subscriptionService: SubscriptionService = {
  async getEntitlements(userId: string): Promise<UserEntitlements> {
    const result = await mockGetSubscriptions(userId);
    return {
      userId: result.userId,
      plan: result.plan,
      subscriptions: result.subscriptions.map((entry) => ({ ...entry })),
    };
  },
};
