/**
 * Abstract subscription service interface — currently backed by mocks.
 * When the .NET Subscriptions endpoints are ready, implement this interface against
 * the real API (e.g. `src/services/dotnet-subscriptions.ts`) and swap the import in
 * `src/providers/SubscriptionProvider.tsx`.
 */

export interface ServiceEntitlement {
  serviceId: string;
  isActive: boolean;
}

export interface UserEntitlements {
  userId: string;
  plan: string;
  subscriptions: ServiceEntitlement[];
}

export interface SubscriptionService {
  getEntitlements(userId: string): Promise<UserEntitlements>;
}
