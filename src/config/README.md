# Configuration & Backend Integration Guide

## Environment Variables for Backend Integration

| Variable | Purpose | Current Default |
|---|---|---|
| `NEXT_PUBLIC_AUTH_API_URL` | `.NET` Auth API base URL | Not set (using `mock-auth`) |
| `NEXT_PUBLIC_SUBSCRIPTIONS_API_URL` | `.NET` Subscriptions API base URL | Not set (using `mock-subscriptions`) |
| `NEXT_PUBLIC_DASHBOARD_URL` | Legacy external dashboard override (`LoginLink`) | `#` (routes internally to `/login`) |
| `NEXT_PUBLIC_DEMO_ENDPOINT` | Demo booking form POST endpoint | Empty (local validation/success only) |
| `NEXT_PUBLIC_APP_STORE_URL` | iOS App Store URL | Empty ("Coming soon" state) |
| `NEXT_PUBLIC_GOOGLE_PLAY_URL` | Google Play Store URL | Empty ("Coming soon" state) |
| `GITHUB_PAGES` | Enables static export (`output: "export"`) when `"true"` | Unset (standard Next.js build) |
| `NEXT_PUBLIC_BASE_PATH` | Optional asset base path override | Empty (or `/Fleet-management-website` when `NEXT_PUBLIC_GITHUB_PAGES=true`) |

## Mock Test Users

Mock accounts are stored in `src/mocks/auth.ts` as salted SHA-256 digests (never plaintext passwords) for frontend verification only and must be replaced with the `.NET` Auth API before production deployment.

| Email | User ID | Subscriptions |
|---|---|---|
| `admin@awafleet.com` | `usr_001` | `gps`, `fuel` active |
| `demo@awafleet.com` | `usr_002` | Unsubscribed |

## Swapping Mocks for `.NET` APIs

All authentication and subscription calls are abstracted behind typed service interfaces in `src/services/`:

1. **Auth (`src/services/auth.ts`)**
   - Implement `AuthService` in a new adapter (e.g. `src/services/dotnet-auth.ts`) targeting `NEXT_PUBLIC_AUTH_API_URL`.
   - Swap the single import in `src/providers/AuthProvider.tsx`:
     ```ts
     import { authService } from "@/services/dotnet-auth";
     ```
2. **Subscriptions (`src/services/subscriptions.ts`)**
   - Implement `SubscriptionService` in a new adapter (e.g. `src/services/dotnet-subscriptions.ts`) targeting `NEXT_PUBLIC_SUBSCRIPTIONS_API_URL`.
   - Swap the single import in `src/providers/SubscriptionProvider.tsx`:
     ```ts
     import { subscriptionService } from "@/services/dotnet-subscriptions";
     ```
3. **Service Catalog (`src/config/services.ts`)**
   - `mergeServicesWithEntitlements()` accepts entitlements keyed by either canonical `id` (e.g. `"gps"`) or `slug` (e.g. `"gps-tracking"`).
   - Dynamic portal routes (`/portal/services/[slug]`) export `generateStaticParams()` over `SERVICE_CATALOG` for static export compatibility.
