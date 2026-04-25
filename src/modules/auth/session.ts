import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/modules/auth/options";
import { hasRole, type RoleSlug } from "@/src/lib/rbac";
import { roleDashboardRoute } from "@/src/lib/navigation";

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function requireSession(allowedRoles?: RoleSlug[]) {
  const session = await getCurrentSession();

  if (!session?.user) {
    redirect("/iniciar-sesion");
  }

  if (allowedRoles && !hasRole(session.user.role, allowedRoles)) {
    redirect(roleDashboardRoute(session.user.role));
  }

  return session;
}
