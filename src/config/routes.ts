/**
 * Centralized application route constants for AWA Fleet Guards.
 * Keeps navigation paths in one place to prevent scattered hardcoded strings.
 */
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  PORTAL: "/portal",
  SERVICE: (slug: string) => `/portal/services/${slug}` as const,
  ABOUT: "/about",
} as const;

export type AppRoute =
  | typeof ROUTES.HOME
  | typeof ROUTES.LOGIN
  | typeof ROUTES.PORTAL
  | typeof ROUTES.ABOUT
  | ReturnType<typeof ROUTES.SERVICE>;
