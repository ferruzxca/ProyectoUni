import { headers } from "next/headers";
import { RoleShell } from "@/src/components/layout/role-shell";
import { requireSession } from "@/src/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession(["TEACHER"]);
  const pathname = (await headers()).get("x-pathname") ?? "/profesor";

  return (
    <RoleShell
      title="Panel del profesor"
      subtitle="Diseña cursos, monitorea progreso y revisa resultados."
      navItems={[
        { href: "/profesor", label: "Dashboard" },
        { href: "/profesor/cursos/nuevo", label: "Nuevo curso" },
        { href: "/profesor/perfil", label: "Perfil" },
      ]}
      currentPath={pathname}
      userName={`${session.user.firstName} ${session.user.lastName}`}
      roleLabel="Profesor"
    >
      {children}
    </RoleShell>
  );
}
