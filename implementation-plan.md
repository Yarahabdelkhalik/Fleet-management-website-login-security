# AWA Fleet Guards — Implementation Plan
## Frontend Authentication & Subscription-Gated Services Portal

> [!IMPORTANT]
> This plan is divided into **6 self-contained phases**. Each phase is scoped so an AI agent (or developer) can complete it independently without exceeding context limits. Phases must be executed **in order** — each builds on the artifacts of the previous one.

---

## Codebase Snapshot (Pre-Work Reference)

Before any work begins, every agent executing a phase should know the existing project structure:

| Aspect | Detail |
|---|---|
| **Framework** | Next.js 15.1 (App Router), React 19, TypeScript |
| **Styling** | Tailwind CSS 3.4 with custom theme in `tailwind.config.ts` |
| **Animation** | GSAP 3.15, Motion (Framer Motion) 14, plus custom CSS keyframes |
| **Fonts** | Rubik (sans), Anton (display), JetBrains Mono (code) via `next/font/google` |
| **Icons** | Hand-rolled SVG icon components in `src/components/ui/Icons.tsx` + Lucide React |
| **i18n** | Client-side `LanguageProvider` context (`en`/`ar`) from `src/content/dictionary.ts` |
| **Path alias** | `@/*` → `./src/*` |
| **Source root** | `src/app/` (App Router), `src/components/`, `src/content/`, `src/config/` |
| **Existing pages** | `/` (Landing), `/about`, `/services/[id]`, `/not-found` |
| **Login button** | `LoginLink` component in `src/components/ui/LoginLink.tsx` — currently shows "coming soon" tooltip or links to `siteConfig.dashboardUrl` |
| **Site config** | `src/config/site.ts` — `dashboardUrl` defaults to `"#"` |
| **Deployment** | Vercel (primary), GitHub Pages (conditional static export) |

### Design Tokens (from `tailwind.config.ts`)

```
Colors:
  navy:       #14213D (primary dark / bg)
  navy-950:   #0D1629
  navy-800:   #1B2B4E
  royal:      #283A88 (hover accent)
  ocean:      #2A7EBD (primary blue)
  ocean-strong: #236CA6 (button bg, 5.6:1 on white)
  sky:        #329BCF
  turquoise:  #65C2C8
  mint:       #7FC4A5
  slate:      #8493A5
  offwhite:   #F5F7FA
  mist:       #EEF2F6
  ink:        #14213D
  ink-muted:  #4A5872
  line:       #DDE3EA
  warn:       #C98A1B
  danger:     #C2413A

Typography:
  font-sans:   var(--font-rubik)
  font-anton:  var(--font-anton)
  font-mono:   var(--font-mono)

Border Radius:
  card:  14px
  panel: 20px

Box Shadow:
  panel: 0 1px 2px rgba(20,33,61,0.04), 0 12px 32px -12px rgba(20,33,61,0.18)
  lift:  0 2px 4px rgba(20,33,61,0.05), 0 24px 48px -20px rgba(20,33,61,0.28)

Button base:   .btn — min-h-[48px], rounded-full, px-6, font-semibold
Primary:       .btn-primary — bg-ocean-strong, text-white, hover:bg-royal
Field:         .field — min-h-[48px], rounded-xl, border-line
```

### Service Card Brand Colors (from `Solutions.tsx`)

| Service ID | Color | Hex |
|---|---|---|
| `gps` | Midnight Navy | `#14213D` |
| `maintenance` | Royal Indigo | `#283A88` |
| `fuel` | Corporate Blue | `#2A7EBD` |
| `driver` | Sky Blue | `#329BCF` |
| `documents` | Slate Gray | `#8493A5` |
| `cargo` | Deep Turquoise | `#48B0B8` |
| `ai-assistant` | Turquoise | `#65C2C8` |
| `cameras` | Mint Green | `#7FC4A5` |

---

## Phase 0 — Foundation: Mock Data Layer, Service Config & Auth State
**Goal:** Build the data backbone that all UI phases depend on — without touching any visual component.

### 0.1 Create Service Catalog Config
**File:** `src/config/services.ts`

Create a typed, centralized catalog of all 8 services. This is the **single source of truth** for service metadata across the portal and the landing page.

```typescript
export interface ServiceDefinition {
  id: string;             // e.g. "gps"
  slug: string;           // URL-safe slug, e.g. "gps-tracking"
  title: string;          // English title (i18n key will override for display)
  description: string;    // English description
  icon: string;           // Icon identifier (maps to icon component)
  route: string;          // e.g. "/portal/services/gps-tracking"
  brandColor: string;     // Hex from Solutions.tsx cardColors
  brandColorName: string; // Human-readable name
}
```

Populate with all 8 services using the data already in `dictionary.ts` (`t.solutions.items`) and `Solutions.tsx` (`cardColors`):

| `id` | `slug` | `route` | `brandColor` |
|---|---|---|---|
| `gps` | `gps-tracking` | `/portal/services/gps-tracking` | `#14213D` |
| `maintenance` | `predictive-maintenance` | `/portal/services/predictive-maintenance` | `#283A88` |
| `fuel` | `fuel-monitoring` | `/portal/services/fuel-monitoring` | `#2A7EBD` |
| `driver` | `driver-behavior` | `/portal/services/driver-behavior` | `#329BCF` |
| `documents` | `insurance-licensing` | `/portal/services/insurance-licensing` | `#8493A5` |
| `cargo` | `cargo-cold-chain` | `/portal/services/cargo-cold-chain` | `#48B0B8` |
| `ai-assistant` | `ai-chatbot` | `/portal/services/ai-chatbot` | `#65C2C8` |
| `cameras` | `camera-surveillance` | `/portal/services/camera-surveillance` | `#7FC4A5` |

Export a `SERVICE_CATALOG` array and a `getServiceBySlug(slug)` / `getServiceById(id)` helper.

### 0.2 Create Mock Auth Module
**File:** `src/mocks/auth.ts`

> [!NOTE]
> This module is **explicitly temporary** — it will be replaced 1:1 by `.NET` Auth endpoint calls. Add a header comment: `// MOCK LAYER — Replace with .NET Auth API integration`

Define two test users:

```typescript
export interface MockUser {
  id: string;
  email: string;
  name: string;
  company: string;
  role: string;
}

export const MOCK_USERS: { email: string; password: string; user: MockUser }[] = [
  {
    email: "admin@awafleet.com",
    password: "admin123",
    user: {
      id: "usr_001",
      email: "admin@awafleet.com",
      name: "Ahmed Hassan",
      company: "AWA Fleet Guards",
      role: "Fleet Manager",
    },
  },
  {
    email: "demo@awafleet.com",
    password: "demo123",
    user: {
      id: "usr_002",
      email: "demo@awafleet.com",
      name: "Sara Ibrahim",
      company: "Demo Transport Co.",
      role: "Operations Lead",
    },
  },
];
```

Implement `mockLogin(email, password): Promise<{ user: MockUser } | { error: string }>`:
- Simulate 800–1200ms delay via `setTimeout` + `Promise`.
- Match against `MOCK_USERS` — return user on match, `"Invalid email or password"` on mismatch.

### 0.3 Create Mock Subscription Module
**File:** `src/mocks/subscriptions.ts`

> [!NOTE]
> `// MOCK LAYER — Replace with .NET Subscription API integration`

Define entitlements per user:

```typescript
export interface SubscriptionEntitlement {
  serviceId: string;
  isActive: boolean;
}

export interface UserSubscription {
  userId: string;
  plan: string;
  subscriptions: SubscriptionEntitlement[];
}
```

- **User `usr_001`** (admin) → all 8 services active.
- **User `usr_002`** (demo) → only `gps`, `fuel`, `driver`, `cameras` active; rest locked.

Implement `mockGetSubscriptions(userId): Promise<UserSubscription>`:
- Simulate 400–600ms delay.
- Return the matching entitlements.

### 0.4 Create Auth Context / Provider
**File:** `src/providers/AuthProvider.tsx`

Create a React Context with:

```typescript
interface AuthState {
  user: MockUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}
```

- Use `"use client"` directive.
- Internal state managed with `useState`.
- `login()` calls `mockLogin()`, updates state, returns result.
- `logout()` clears user, redirects to `/login` via `useRouter`.
- **Do NOT persist to localStorage** (PRD says no session persistence).
- Export `useAuth()` hook.

### 0.5 Create Subscription Context / Provider
**File:** `src/providers/SubscriptionProvider.tsx`

```typescript
interface SubscriptionContextValue {
  subscriptions: SubscriptionEntitlement[];
  isLoaded: boolean;
  isServiceActive: (serviceId: string) => boolean;
}
```

- Fetches subscriptions via `mockGetSubscriptions()` whenever `AuthProvider.user` changes.
- Export `useSubscription()` hook.
- If user is null, subscriptions are empty.

### 0.6 Wire Providers into Layout
**File:** Modify `src/app/layout.tsx`

Wrap the existing `<LanguageProvider>` children with `<AuthProvider>` and `<SubscriptionProvider>`:

```tsx
<LanguageProvider>
  <AuthProvider>
    <SubscriptionProvider>
      {children}
    </SubscriptionProvider>
  </AuthProvider>
</LanguageProvider>
```

### 0.7 Add Route Constants
**File:** `src/config/routes.ts`

Centralize all route paths:

```typescript
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  PORTAL: "/portal",
  SERVICE: (slug: string) => `/portal/services/${slug}`,
  ABOUT: "/about",
} as const;
```

### Acceptance Criteria — Phase 0
- [ ] `src/config/services.ts` exports `SERVICE_CATALOG` with all 8 services, typed.
- [ ] `src/mocks/auth.ts` exports `mockLogin()` with 2 test users, simulated delay.
- [ ] `src/mocks/subscriptions.ts` exports `mockGetSubscriptions()` with per-user entitlements.
- [ ] `src/providers/AuthProvider.tsx` exports `useAuth()` with `login`, `logout`, `user`, `isAuthenticated`.
- [ ] `src/providers/SubscriptionProvider.tsx` exports `useSubscription()` with `isServiceActive()`.
- [ ] `src/config/routes.ts` exports centralized `ROUTES` object.
- [ ] Providers wrapped in `layout.tsx` without breaking existing pages.
- [ ] `npm run build` passes with zero errors.

---

## Phase 1 — Login Page UI
**Goal:** Build the `/login` route with video background, login form, full validation, and mock auth integration.

### 1.1 Create Login Page Route
**File:** `src/app/login/page.tsx`

Create the page component (`LoginPage`) as a `"use client"` component:

**Layout structure:**
```
<div class="relative min-h-screen flex items-center justify-center">
  <!-- Background Video Layer -->
  <video ... />
  <!-- Dark Overlay -->
  <div class="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy/50 to-navy-950/80" />
  <!-- Login Card (centered) -->
  <div class="relative z-10 w-full max-w-md px-5">
    <LoginForm />
  </div>
</div>
```

**Video background requirements:**
- `<video>` element: `autoPlay`, `muted`, `loop`, `playsInline`, `preload="auto"`.
- `poster` attribute pointing to a placeholder poster image (create `public/assets/login/login-poster.webp` — can be a copy or placeholder of the existing hero poster).
- Video `src` pointing to `public/assets/login/login-bg.mp4` — create this path with a clearly marked comment: `{/* TODO: Replace with final video asset */}`. For now, the poster will show as the video file won't exist.
- CSS: `object-fit: cover`, `absolute inset-0`, `w-full h-full`.
- Respect `prefers-reduced-motion`: use a `useEffect` + `matchMedia('(prefers-reduced-motion: reduce)')` to pause the video and show only the poster.
- The video must NOT block the form from being interactive (no layout dependency on video load).

**Overlay:**
- Gradient overlay div matching the hero veil pattern from `globals.css` but adapted for login readability:
  ```
  background: linear-gradient(
    to bottom,
    rgba(13, 22, 41, 0.75) 0%,
    rgba(20, 33, 61, 0.60) 50%,
    rgba(13, 22, 41, 0.80) 100%
  );
  ```

### 1.2 Create LoginForm Component
**File:** `src/components/auth/LoginForm.tsx`

**Visual design (must match site theme):**
- Card container: `bg-white/[0.07] backdrop-blur-xl border border-white/[0.12] rounded-panel shadow-lift p-8 md:p-10`
- AWA logo at the top center — use existing `<Logo tone="light" />` component.
- "Sign in to your account" subtitle — `text-white/70 text-base font-medium`

**Form fields (reuse `.field` class with dark-theme override):**

**Email field:**
- Label: "Email address" (white text)
- Input: Override `.field` for dark context → `bg-white/[0.08] border-white/[0.15] text-white placeholder:text-white/40 focus:border-sky focus:ring-sky/20`
- Validation: required, regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Error message: "Enter a valid email address" — `text-danger text-sm mt-1.5`

**Password field:**
- Label: "Password" (white text)
- Same dark-theme field styling.
- **Show/hide toggle button** inside the field (positioned `absolute right-3`):
  - Eye icon / EyeOff icon (use Lucide's `Eye`/`EyeOff` or add SVG to `Icons.tsx`)
  - Toggle between `type="password"` and `type="text"`
  - `aria-label="Show password"` / `"Hide password"`
- Validation: required, minimum display (no length rules for mock)
- Error message: "Password is required"

**Submit button:**
- Text: "Sign In"
- Base style: `btn-primary w-full` (matches site CTA buttons)
- Loading state: replace text with a spinner + "Signing in…", set `disabled`
- Error state (invalid credentials): Show a banner above the button:
  ```
  <div class="rounded-xl bg-danger/15 border border-danger/25 px-4 py-3 text-sm text-danger">
    Invalid email or password
  </div>
  ```

**Form behavior:**
- `onSubmit` → prevent default, validate fields, call `useAuth().login(email, password)`.
- On success → `router.push(ROUTES.PORTAL)`.
- On error → display error banner, clear loading state.
- `Enter` key submits the form (native `<form>` behavior).
- All fields have visible `:focus-visible` outlines (already set in `globals.css`).

### 1.3 Update LoginLink to Navigate to `/login`
**File:** Modify `src/components/ui/LoginLink.tsx`

Change the component so that when `isDashboardConfigured` is `false` (current default), instead of showing a "coming soon" tooltip, it renders as a Next.js `<Link href="/login">`:

```tsx
import Link from "next/link";
import { ROUTES } from "@/config/routes";

// When dashboard URL is configured → external <a> to dashboard
// When not configured → internal <Link> to /login page
if (!isDashboardConfigured) {
  return (
    <Link href={ROUTES.LOGIN} className={className}>
      {children}
    </Link>
  );
}
```

This wires up NAV-01: clicking Login on the Landing Page now navigates to `/login`.

### 1.4 Add i18n Keys for Login
**File:** Modify `src/content/dictionary.ts`

Add a `login` section to both `en` and `ar` dictionaries:

```typescript
login: {
  title: "Sign In",
  subtitle: "Sign in to your account",
  email: "Email address",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  submit: "Sign In",
  submitting: "Signing in…",
  errorInvalid: "Invalid email or password",
  errorEmailRequired: "Enter a valid email address",
  errorPasswordRequired: "Password is required",
},
```

And the Arabic equivalents:
```typescript
login: {
  title: "تسجيل الدخول",
  subtitle: "سجّل دخولك إلى حسابك",
  email: "البريد الإلكتروني",
  password: "كلمة المرور",
  showPassword: "إظهار كلمة المرور",
  hidePassword: "إخفاء كلمة المرور",
  submit: "تسجيل الدخول",
  submitting: "جارٍ تسجيل الدخول…",
  errorInvalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  errorEmailRequired: "أدخل بريدًا إلكترونيًا صالحًا",
  errorPasswordRequired: "كلمة المرور مطلوبة",
},
```

Update the `Dictionary` type to include the new `login` section.

### 1.5 Create Placeholder Assets
**Files:**
- `public/assets/login/login-poster.webp` — Copy the existing `public/assets/hero-video/hero-poster.webp` as the poster fallback.
- `public/assets/login/` — Add a README or comment in the code: `// TODO: Replace login-poster.webp and add login-bg.mp4 with final video asset`

### Acceptance Criteria — Phase 1
- [ ] `/login` renders with a full-screen video background (poster fallback if no video file).
- [ ] Dark overlay ensures WCAG AA contrast for all form text.
- [ ] Email field validates format; shows inline error for empty/invalid.
- [ ] Password field has working show/hide toggle.
- [ ] Submit button shows loading spinner during mock auth delay.
- [ ] Invalid credentials display "Invalid email or password" banner.
- [ ] Successful login with `admin@awafleet.com` / `admin123` redirects to `/portal`.
- [ ] Successful login with `demo@awafleet.com` / `demo123` redirects to `/portal`.
- [ ] Clicking "Login" in the Navbar navigates to `/login`.
- [ ] `prefers-reduced-motion` pauses the video.
- [ ] Form is fully keyboard-operable; Enter submits.
- [ ] `npm run build` passes.

---

## Phase 2 — Services Portal Page & Service Cards
**Goal:** Build the `/portal` route with the authenticated services grid, showing all 8 service cards with entitlement-driven active/locked states.

### 2.1 Create Portal Layout
**File:** `src/app/portal/layout.tsx`

Create a portal-specific layout (nested under the root layout):

```tsx
"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ROUTES } from "@/config/routes";
import Navbar from "@/components/sections/Navbar";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return <PortalLoadingSkeleton />; // Full-page skeleton
  }

  return (
    <>
      <Navbar forceTone="dark" />
      <main className="pt-[84px] min-h-screen bg-navy-950">
        {children}
      </main>
    </>
  );
}
```

This implements AUTH-02 (route guard) and provides a consistent portal shell.

**PortalLoadingSkeleton:** A simple full-page centered spinner on a dark background — `bg-navy-950 text-white flex items-center justify-center min-h-screen`.

### 2.2 Create Portal Header Component
**File:** `src/components/portal/PortalHeader.tsx`

A section header for the portal page:

```tsx
interface PortalHeaderProps {
  userName: string;
  companyName: string;
}
```

Design:
- Background: `bg-navy-950` (dark, consistent with site dark sections)
- Container: `container` class (matches site-wide content width)
- Greeting: "Welcome back, {userName}" — `text-h3 font-bold text-white`
- Subtitle: "{companyName} — Services Portal" — `text-lead text-white/60`
- Optional: Logout button (top-right) — `btn` with ghost-light styling
  - On click: calls `useAuth().logout()`
  - Text: "Sign Out" with a logout icon

### 2.3 Create ServiceCard Component
**File:** `src/components/portal/ServiceCard.tsx`

This is the most critical UI component. It renders a **single service card** in one of two states.

**Props:**
```typescript
interface ServiceCardProps {
  service: ServiceDefinition;      // From config/services.ts
  isSubscribed: boolean;           // From SubscriptionProvider
  dictionaryItem: SolutionItem;    // The matching item from t.solutions.items
  lang: Lang;
}
```

**Active (subscribed) state — SUB-01, SUB-02, SUB-03:**
- Must visually match the existing Solutions section cards on the Landing Page.
- `backgroundColor: service.brandColor` (inline style)
- `className`: `group flex h-full min-h-[300px] flex-col justify-between rounded-[24px] p-7 text-white shadow-panel transition duration-300 ease-out hover:-translate-y-2 hover:shadow-lift will-change-transform cursor-pointer`
- Title: `text-xl font-bold leading-snug text-white`
- Description: `text-sm leading-relaxed text-white`
- Action button: `"Open Service →"` — styled as `inline-flex items-center gap-2 rounded-full bg-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/30`
- Wrapping the entire card in a Next.js `<Link href={service.route}>`.
- Icon/visual: Use the same approach as the Landing Page — if icons are defined per service, include them. Otherwise, the card color and title are the visual identifier.

**Locked (unsubscribed) state — UNSUB-01 through UNSUB-07:**
- Background: `bg-[#1B2335]` (a muted dark slate that harmonizes with the navy theme — NOT a gray that clashes with the dark portal)
- Card classes: `relative flex h-full min-h-[300px] flex-col justify-between rounded-[24px] p-7 text-white/50 shadow-panel`
- Apply a `grayscale` + reduced opacity feel via `opacity-60` on text, desaturated background
- **Lock overlay:**
  ```tsx
  <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white/50">
    <LockIcon className="h-3.5 w-3.5" />
    <span>Locked</span>
  </div>
  ```
- **No navigation**: render as a `<div>` instead of `<Link>`, with `aria-disabled="true"` and `role="group"`.
- Action button: styled as disabled — `bg-white/[0.06] text-white/30 cursor-not-allowed` — text: "Not Available"
- **Tooltip on hover/click**: On hover, show a tooltip:
  ```
  "Not Included in Your Plan"
  ```
  Implementation: Use CSS `group-hover` or a small React state toggle:
  ```tsx
  <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded-lg bg-navy px-3 py-2 text-xs font-medium text-white shadow-lift">
    Not Included in Your Plan
  </div>
  ```
- **Accessibility**: `aria-label="{service.title} — Not included in your plan"` on the card container.

### 2.4 Create Portal Page
**File:** `src/app/portal/page.tsx`

```tsx
"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useSubscription } from "@/providers/SubscriptionProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { SERVICE_CATALOG } from "@/config/services";
import PortalHeader from "@/components/portal/PortalHeader";
import ServiceCard from "@/components/portal/ServiceCard";
import Reveal from "@/components/ui/Reveal";

export default function PortalPage() {
  const { user } = useAuth();
  const { isServiceActive, isLoaded } = useSubscription();
  const { t, lang } = useLanguage();

  if (!user || !isLoaded) return <LoadingSkeleton />;

  return (
    <div className="pb-20">
      <PortalHeader userName={user.name} companyName={user.company} />

      <section className="container mt-12">
        <Reveal>
          <h2 className="text-h2 font-bold text-white">
            {/* i18n: "Your Services" */}
          </h2>
          <p className="text-lead text-white/60 mt-3 max-w-prose">
            {/* i18n: "Access your fleet management services below." */}
          </p>
        </Reveal>

        {/* 4x2 Desktop / 2-col Tablet / 1-col Mobile — matches Solutions grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CATALOG.map((service, idx) => {
            const dictItem = t.solutions.items.find(item => item.id === service.id);
            return (
              <Reveal key={service.id} delay={idx * 75}>
                <ServiceCard
                  service={service}
                  isSubscribed={isServiceActive(service.id)}
                  dictionaryItem={dictItem}
                  lang={lang}
                />
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
```

### 2.5 Add i18n Keys for Portal
**File:** Modify `src/content/dictionary.ts`

Add a `portal` section:

```typescript
portal: {
  pageTitle: "Services Portal",
  greeting: "Welcome back",
  subtitle: "Services Portal",
  sectionTitle: "Your Services",
  sectionDescription: "Access your fleet management services below. Active services are ready to use; locked services are not included in your current plan.",
  openService: "Open Service",
  readMore: "Read More",
  notAvailable: "Not Available",
  locked: "Locked",
  notIncluded: "Not Included in Your Plan",
  signOut: "Sign Out",
  comingSoon: "Coming Soon",
},
```

And Arabic equivalents.

### 2.6 Add Lock Icon to Icons.tsx
**File:** Modify `src/components/ui/Icons.tsx`

Add `IconLock` and `IconLogout`:

```tsx
export const IconLock = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const IconLogout = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
);

export const IconEye = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const IconEyeOff = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);
```

### Acceptance Criteria — Phase 2
- [ ] `/portal` displays all 8 service cards in a responsive 4×2 / 2-col / 1-col grid.
- [ ] Cards for user `usr_001` (admin) → all 8 in full brand color, clickable.
- [ ] Cards for user `usr_002` (demo) → 4 active + 4 locked.
- [ ] Active cards show brand color, title, description, "Open Service →" button.
- [ ] Active cards link to the correct service route.
- [ ] Locked cards show muted/dark style, lock icon, "Not Available" button.
- [ ] Locked card hover reveals "Not Included in Your Plan" tooltip.
- [ ] Locked cards produce NO route change on click.
- [ ] Locked cards have `aria-disabled="true"`.
- [ ] Portal header shows user name, company, and Sign Out button.
- [ ] Sign Out clears session and redirects to `/login`.
- [ ] Unauthenticated access to `/portal` redirects to `/login`.
- [ ] Design matches the Landing Page's Solutions section visual language.
- [ ] `npm run build` passes.

---

## Phase 3 — Placeholder Service Routes & Navigation Verification
**Goal:** Create placeholder pages for each service so active cards navigate correctly, plus the portal loading skeleton.

### 3.1 Create Dynamic Service Route
**File:** `src/app/portal/services/[slug]/page.tsx`

A single dynamic route that handles all 8 services:

```tsx
"use client";

import { useParams, notFound } from "next/navigation";
import { getServiceBySlug, SERVICE_CATALOG } from "@/config/services";
import { useLanguage } from "@/components/LanguageProvider";
import { useSubscription } from "@/providers/SubscriptionProvider";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/routes";
import Link from "next/link";

export default function ServicePage() {
  const { slug } = useParams<{ slug: string }>();
  const service = getServiceBySlug(slug);
  const { isServiceActive } = useSubscription();
  const { t } = useLanguage();
  const router = useRouter();

  if (!service) return notFound();

  // If user doesn't have this service, redirect to portal
  if (!isServiceActive(service.id)) {
    router.replace(ROUTES.PORTAL);
    return null;
  }

  const dictItem = t.solutions.items.find(item => item.id === service.id);

  return (
    <div className="container py-16 text-center">
      {/* Colored accent bar */}
      <div
        className="mx-auto mb-8 h-1.5 w-20 rounded-full"
        style={{ backgroundColor: service.brandColor }}
      />

      <h1 className="text-h2 font-bold text-white">
        {dictItem?.title ?? service.title}
      </h1>

      <p className="text-lead text-white/60 mt-4 max-w-prose mx-auto">
        {dictItem?.description ?? service.description}
      </p>

      {/* Coming Soon badge */}
      <div className="mt-10 inline-flex items-center gap-2 rounded-full bg-white/[0.08] border border-white/[0.12] px-6 py-3 text-sm font-medium text-white/70">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-turquoise opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-turquoise" />
        </span>
        Coming Soon — Dashboard Under Development
      </div>

      {/* Back to Portal */}
      <div className="mt-10">
        <Link
          href={ROUTES.PORTAL}
          className="btn-ghost-light !border-white/20 hover:!bg-white/10"
        >
          ← Back to Services
        </Link>
      </div>
    </div>
  );
}
```

### 3.2 Protect Service Routes
The service page already checks `isServiceActive()` above. Additionally, the portal `layout.tsx` already guards the entire `/portal/*` tree against unauthenticated access.

**Edge cases to verify:**
- Direct URL to `/portal/services/gps-tracking` while unauthenticated → redirect to `/login`.
- Direct URL to `/portal/services/predictive-maintenance` for `usr_002` (not subscribed) → redirect to `/portal`.
- Direct URL to `/portal/services/nonexistent-slug` → 404.

### 3.3 Verify Navigation End-to-End
Create a checklist the agent must manually verify by testing:

1. Landing Page → click Login → arrives at `/login`.
2. `/login` → enter `admin@awafleet.com` / `admin123` → arrives at `/portal` with 8 active cards.
3. Click "Open Service →" on GPS card → arrives at `/portal/services/gps-tracking` → shows "Coming Soon".
4. Click "← Back to Services" → arrives at `/portal`.
5. Click Sign Out → arrives at `/login`.
6. `/login` → enter `demo@awafleet.com` / `demo123` → arrives at `/portal` with 4 active + 4 locked.
7. Click on a locked card → nothing happens, tooltip shows.
8. Navigate to `/portal` while unauthenticated → redirected to `/login`.
9. Navigate to `/portal/services/gps-tracking` while unauthenticated → redirected to `/login`.

### Acceptance Criteria — Phase 3
- [ ] All 8 service slugs resolve to a placeholder page with correct title and "Coming Soon."
- [ ] Active service pages display the service's brand color accent.
- [ ] "Back to Services" link navigates to `/portal`.
- [ ] Non-existent slugs return 404.
- [ ] Unsubscribed service routes redirect to `/portal`.
- [ ] Unauthenticated access to any `/portal/*` route redirects to `/login`.
- [ ] Full navigation flow verified end-to-end for both test users.
- [ ] `npm run build` passes.

---

## Phase 4 — Responsive Polish, Accessibility & Performance
**Goal:** Polish all new pages for responsive breakpoints, WCAG 2.1 AA accessibility, and Core Web Vitals.

### 4.1 Responsive Audit & Fixes

**Login Page responsive targets:**
- **Mobile (< 640px)**: Card full width with `px-5`, video poster fallback visible.
- **Tablet (640–1024px)**: Card `max-w-md` centered.
- **Desktop (> 1024px)**: Card `max-w-md` centered, video visible.
- Ensure the form card never overflows viewport height — add `overflow-y-auto max-h-[90vh]` if needed.

**Portal responsive targets:**
- **Mobile (< 768px)**: 1-column grid, full-width cards. Portal header stacked.
- **Tablet (768–1024px)**: 2-column grid.
- **Desktop (> 1024px)**: 4-column grid (matches Solutions section).
- **XL (> 1320px)**: Container maxes at `1320px` (from `tailwind.config.ts`).

**Test at these viewport widths:** 375px (iPhone SE), 390px (iPhone 14), 768px (iPad), 1024px (iPad Pro), 1280px, 1440px.

**Specific checks:**
- No horizontal overflow at any breakpoint.
- Cards maintain equal height within rows.
- Text doesn't overflow card boundaries.
- Buttons remain tappable (min 48px height maintained).
- Login form inputs are comfortable on mobile (no zoom on focus — font-size ≥ 16px).

### 4.2 Accessibility Pass

**Login Page:**
- Form wrapped in `<form>` with `aria-label="Sign in to your account"`.
- All inputs have associated `<label>` elements (not just placeholders).
- Error messages linked to fields via `aria-describedby`.
- Submit button: `aria-busy="true"` during loading.
- Invalid field: `aria-invalid="true"` (already handled by `.field[aria-invalid="true"]` styles).
- Focus order: Email → Password → Toggle → Submit.
- Login card has `role="main"` or is within a `<main>` landmark.

**Portal:**
- Service grid: `role="list"` on the grid, `role="listitem"` on each card wrapper.
- Active cards: standard link semantics via `<Link>`.
- Locked cards: `aria-disabled="true"`, `role="group"`, `aria-label="{title} — Not included in your plan"`.
- Tooltip text accessible: use `aria-describedby` linking to the tooltip content (even when visually hidden).
- Sign Out button: `aria-label="Sign out of your account"`.
- Portal page: `<h1>` for page title (use visually hidden h1 if design doesn't show one).

**Color contrast verification:**
- White text on each brand color background — check all 8 service colors:
  - `#14213D` → ✅ (high contrast)
  - `#283A88` → ✅
  - `#2A7EBD` → check, may need `font-bold` for smaller text
  - `#329BCF` → ⚠️ verify — may need darker text or bolder weight
  - `#8493A5` → ⚠️ white text may fail AA — consider using `text-navy` or `text-ink` for this card
  - `#48B0B8` → ⚠️ verify
  - `#65C2C8` → ⚠️ white text likely fails — consider `text-navy`
  - `#7FC4A5` → ⚠️ white text likely fails — consider `text-navy`

> [!WARNING]
> The existing Landing Page Solutions section uses white text on ALL card colors. If that's the established design, maintain it for consistency. But if any card text fails 4.5:1 ratio, add `font-bold` (which passes at 3:1 for large text) or document it as a known issue. The portal cards should match whatever the landing page does.

### 4.3 Performance Optimization

**Login Page (NFR-01: LCP ≤ 2.5s):**
- Video must NOT be the LCP element. The form card and poster image should render first.
- Video: add `preload="none"` or `preload="metadata"` and start playback only after the page is interactive (use `useEffect` to call `video.play()` after mount).
- Poster image: `<link rel="preload" as="image" ...>` in the page head (or via Next.js metadata).
- Form card: static HTML, no JS dependency for initial render.

**Portal:**
- Service cards are static data — no network waterfall.
- Use `Reveal` component for staggered entrance (already built).
- No heavy images in the portal grid.

### 4.4 Reduced Motion Support

Add to the existing `@media (prefers-reduced-motion: reduce)` block in `globals.css`:

```css
/* Login video falls back to poster */
@media (prefers-reduced-motion: reduce) {
  .login-video { display: none; }
  .login-poster { display: block; }
}
```

Also handle via JS (the `matchMedia` check in Phase 1) as a belt-and-suspenders approach.

### Acceptance Criteria — Phase 4
- [ ] Login page renders correctly at 375px, 768px, 1024px, 1440px.
- [ ] Portal grid displays 1/2/4 columns at correct breakpoints.
- [ ] No horizontal overflow at any viewport.
- [ ] All form fields have `<label>` elements and `aria-describedby` for errors.
- [ ] Locked cards have `aria-disabled="true"` and descriptive `aria-label`.
- [ ] Keyboard-only user can complete the full login → portal → service flow.
- [ ] `prefers-reduced-motion` suppresses the login video.
- [ ] Login page LCP is not blocked by the video element.
- [ ] `npm run build` passes.

---

## Phase 5 — Integration Readiness & Final QA
**Goal:** Prepare the mock layer for `.NET` backend swap, add developer documentation, and verify all acceptance criteria.

### 5.1 Create Auth Service Interface
**File:** `src/services/auth.ts`

Define the interface that the `.NET` integration will implement:

```typescript
// src/services/auth.ts
// Abstract auth service interface — currently backed by mocks.
// When .NET endpoints are ready, implement this interface against
// the real API and swap the import in AuthProvider.tsx.

export interface AuthService {
  login(email: string, password: string): Promise<AuthResult>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
  token?: string; // For future JWT handling
}

export interface User {
  id: string;
  email: string;
  name: string;
  company: string;
  role: string;
}
```

### 5.2 Create Subscription Service Interface
**File:** `src/services/subscriptions.ts`

```typescript
export interface SubscriptionService {
  getEntitlements(userId: string): Promise<UserEntitlements>;
}

export interface UserEntitlements {
  userId: string;
  plan: string;
  subscriptions: ServiceEntitlement[];
}

export interface ServiceEntitlement {
  serviceId: string;
  isActive: boolean;
}
```

### 5.3 Create Mock Implementations
**Files:** `src/services/mock-auth.ts` and `src/services/mock-subscriptions.ts`

Move the logic from `src/mocks/auth.ts` and `src/mocks/subscriptions.ts` into implementations of the above interfaces. Update `AuthProvider.tsx` and `SubscriptionProvider.tsx` to import from the service layer:

```typescript
// src/providers/AuthProvider.tsx
import { authService } from "@/services/mock-auth";
// When ready, change to:
// import { authService } from "@/services/dotnet-auth";
```

### 5.4 Add Environment Variable Documentation
**File:** Update or create `src/config/README.md` or add to existing docs:

```markdown
## Environment Variables for Backend Integration

| Variable | Purpose | Current |
|---|---|---|
| `NEXT_PUBLIC_AUTH_API_URL` | .NET Auth API base URL | Not set (using mocks) |
| `NEXT_PUBLIC_SUBSCRIPTIONS_API_URL` | .NET Subscriptions API base URL | Not set (using mocks) |
| `NEXT_PUBLIC_DASHBOARD_URL` | External dashboard URL (legacy) | `#` |

## Mock Test Users

| Email | Password | Subscriptions |
|---|---|---|
| admin@awafleet.com | admin123 | All 8 services |
| demo@awafleet.com | demo123 | GPS, Fuel, Driver, Cameras only |
```

### 5.5 Final Acceptance Criteria Verification

Run through every item from PRD Section 7:

| # | Criterion | Verify |
|---|---|---|
| 1 | Login button → `/login` | ✓ |
| 2 | Login page: video background + overlay + themed card | ✓ |
| 3 | Email validation, password toggle, loading, error states | ✓ |
| 4 | Successful login → portal with 8 cards | ✓ |
| 5 | Subscribed cards: full color, navigable | ✓ |
| 6 | Unsubscribed cards: muted, non-navigable, lock, tooltip | ✓ |
| 7 | Card states driven by entitlement config (toggle mock data to verify) | ✓ |
| 8 | Responsive across desktop/tablet/mobile | ✓ |
| 9 | Unauthenticated portal access → `/login` | ✓ |
| 10 | Visual consistency with Landing Page theme | ✓ |
| 11 | Locked card interactions: no route change, no 404 | ✓ |

### 5.6 Verify Build & Deployment Compatibility
- Run `npm run build` — must pass with zero errors.
- Verify that the Vercel deployment pipeline is unaffected (no new server-side requirements since this is all frontend).
- Verify the GitHub Pages conditional export (`output: "export"`) still works if needed — note that dynamic routes (`/portal/services/[slug]`) require `generateStaticParams` for static export. Add this if GitHub Pages support is required:
  ```typescript
  export function generateStaticParams() {
    return SERVICE_CATALOG.map(s => ({ slug: s.slug }));
  }
  ```

### Acceptance Criteria — Phase 5
- [ ] `src/services/auth.ts` and `src/services/subscriptions.ts` define clean interfaces.
- [ ] Mock implementations match the interfaces.
- [ ] Providers import from the service layer (single swap point for .NET).
- [ ] Developer docs explain mock users, env vars, and swap instructions.
- [ ] All 11 acceptance criteria from PRD Section 7 verified.
- [ ] `npm run build` passes.
- [ ] No console errors or warnings in development.

---

## File Tree Summary (New & Modified Files)

```
src/
├── app/
│   ├── layout.tsx                          ← MODIFIED (wrap with AuthProvider, SubscriptionProvider)
│   ├── login/
│   │   └── page.tsx                        ← NEW (Login page)
│   └── portal/
│       ├── layout.tsx                      ← NEW (Auth guard, portal shell)
│       ├── page.tsx                        ← NEW (Services portal grid)
│       └── services/
│           └── [slug]/
│               └── page.tsx               ← NEW (Placeholder service pages)
├── components/
│   ├── auth/
│   │   └── LoginForm.tsx                  ← NEW
│   ├── portal/
│   │   ├── PortalHeader.tsx               ← NEW
│   │   └── ServiceCard.tsx                ← NEW
│   ├── sections/
│   │   └── Navbar.tsx                     ← UNCHANGED (already supports forceTone)
│   └── ui/
│       ├── Icons.tsx                      ← MODIFIED (add Lock, Logout, Eye, EyeOff)
│       └── LoginLink.tsx                  ← MODIFIED (navigate to /login)
├── config/
│   ├── routes.ts                          ← NEW
│   ├── services.ts                        ← NEW
│   └── site.ts                            ← UNCHANGED
├── content/
│   └── dictionary.ts                      ← MODIFIED (add login + portal i18n keys)
├── mocks/
│   ├── auth.ts                            ← NEW
│   └── subscriptions.ts                   ← NEW
├── providers/
│   ├── AuthProvider.tsx                   ← NEW
│   └── SubscriptionProvider.tsx           ← NEW
├── services/
│   ├── auth.ts                            ← NEW (interface)
│   ├── subscriptions.ts                   ← NEW (interface)
│   ├── mock-auth.ts                       ← NEW (mock implementation)
│   └── mock-subscriptions.ts              ← NEW (mock implementation)
public/
└── assets/
    └── login/
        ├── login-poster.webp              ← NEW (placeholder)
        └── login-bg.mp4                   ← PLACEHOLDER (not committed — documented)
```

---

## Execution Order & Dependencies

```mermaid
flowchart LR
    P0["Phase 0\nFoundation"] --> P1["Phase 1\nLogin Page"]
    P0 --> P2["Phase 2\nServices Portal"]
    P1 --> P3["Phase 3\nService Routes"]
    P2 --> P3
    P3 --> P4["Phase 4\nPolish & A11y"]
    P4 --> P5["Phase 5\nIntegration Ready"]
```

> [!TIP]
> **Phase 1 and Phase 2 can run in parallel** after Phase 0 is complete, since they touch different pages and components. Phase 3 requires both to be done. Phase 4 and 5 are sequential finishers.
