/**
 * Centralized static asset base path & URL helper.
 * Supports local dev, production hosting, and GitHub Pages subpath exports.
 */
export const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ||
  (process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? "/Fleet-management-website" : "");

/**
 * Resolves a public asset path (e.g. "/images/brand/awa-logo-light.svg")
 * with the configured BASE_PATH prefix.
 */
export function assetUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}
