import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/config/routes";
import { AUTH_COOKIE_NAME, getSafeRedirectPath } from "@/lib/security";

/**
 * Validates the presence and expiration timestamp of the session indicator cookie.
 * NOTE: This middleware runs on standard Next.js server deployments (Node/Vercel).
 * On static exports (GitHub Pages), `PortalLayout` and the embedded GPS app guard
 * enforce equivalent client-side checks.
 */
function hasActiveSessionCookie(request: NextRequest): boolean {
  const rawValue = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!rawValue) return false;

  const decoded = decodeURIComponent(rawValue);
  const dotIndex = decoded.lastIndexOf(".");
  if (dotIndex <= 0) return false;

  const sessionId = decoded.slice(0, dotIndex);
  const expiresAt = Number(decoded.slice(dotIndex + 1));

  if (sessionId.length < 8 || !Number.isFinite(expiresAt)) {
    return false;
  }

  return expiresAt > Date.now();
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPortalRoute = pathname === ROUTES.PORTAL || pathname.startsWith(`${ROUTES.PORTAL}/`);
  const isGpsAssetRoute = pathname === "/gps-app" || pathname.startsWith("/gps-app/");

  if (isPortalRoute || isGpsAssetRoute) {
    if (!hasActiveSessionCookie(request)) {
      // For non-HTML GPS subresources (JS/CSS/images), fail closed with 401
      if (isGpsAssetRoute && !pathname.endsWith(".html") && pathname !== "/gps-app" && pathname !== "/gps-app/") {
        return new NextResponse("Unauthorized", {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        });
      }

      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = ROUTES.LOGIN;
      loginUrl.search = "";

      const requestedTarget = isGpsAssetRoute
        ? ROUTES.SERVICE("gps-tracking")
        : getSafeRedirectPath(pathname, ROUTES.PORTAL);

      if (requestedTarget && requestedTarget !== ROUTES.PORTAL) {
        loginUrl.searchParams.set("next", requestedTarget);
      }

      const redirectResponse = NextResponse.redirect(loginUrl);
      redirectResponse.headers.set("Cache-Control", "no-store, max-age=0");
      return redirectResponse;
    }

    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("X-Frame-Options", "SAMEORIGIN");
    return response;
  }

  if (pathname === ROUTES.LOGIN) {
    const response = NextResponse.next();
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/portal", "/portal/:path*", "/gps-app/:path*"],
};
