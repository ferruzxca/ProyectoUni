import type { RoleSlug } from "@/src/lib/rbac";

export function roleDashboardRoute(role: RoleSlug) {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin";
    case "TEACHER":
      return "/profesor";
    default:
      return "/alumno";
  }
}

export function routePrefixByRole(role: RoleSlug) {
  return roleDashboardRoute(role);
}
