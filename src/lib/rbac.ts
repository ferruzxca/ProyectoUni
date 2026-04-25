export const ROLE_SLUGS = ["STUDENT", "TEACHER", "SUPER_ADMIN"] as const;

export type RoleSlug = (typeof ROLE_SLUGS)[number];

const routeRoles: Record<string, RoleSlug[]> = {
  "/alumno": ["STUDENT"],
  "/profesor": ["TEACHER"],
  "/admin": ["SUPER_ADMIN"],
};

export function isRole(value: string): value is RoleSlug {
  return ROLE_SLUGS.includes(value as RoleSlug);
}

export function hasRole(role: RoleSlug | null | undefined, allowed: RoleSlug[]) {
  return role ? allowed.includes(role) : false;
}

export function hasRouteAccess(pathname: string, role: RoleSlug) {
  const matched = Object.entries(routeRoles).find(([prefix]) =>
    pathname.startsWith(prefix),
  );

  if (!matched) {
    return true;
  }

  return matched[1].includes(role);
}
