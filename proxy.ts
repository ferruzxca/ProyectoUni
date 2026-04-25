import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { roleDashboardRoute, routePrefixByRole } from "@/src/lib/navigation";
import { hasRouteAccess, ROLE_SLUGS } from "@/src/lib/rbac";

const authPages = [
  "/iniciar-sesion",
  "/registro",
  "/recuperar-contrasena",
  "/restablecer-contrasena",
];

const protectedPrefixes = ["/alumno", "/profesor", "/admin"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request });
  const role =
    token?.role && ROLE_SLUGS.includes(token.role as (typeof ROLE_SLUGS)[number])
      ? (token.role as (typeof ROLE_SLUGS)[number])
      : null;

  const isProtected = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );
  const isAuthPage = authPages.some((prefix) => pathname.startsWith(prefix));

  if (isProtected && !role) {
    const redirectUrl = new URL("/iniciar-sesion", request.url);
    redirectUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (role && isAuthPage) {
    return NextResponse.redirect(new URL(roleDashboardRoute(role), request.url));
  }

  if (role && isProtected && !hasRouteAccess(pathname, role)) {
    return NextResponse.redirect(new URL(routePrefixByRole(role), request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/iniciar-sesion/:path*",
    "/registro/:path*",
    "/recuperar-contrasena/:path*",
    "/restablecer-contrasena/:path*",
    "/alumno/:path*",
    "/profesor/:path*",
    "/admin/:path*",
  ],
};
