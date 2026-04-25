import { headers } from "next/headers";
import { RoleShell } from "@/src/components/layout/role-shell";
import { requireSession } from "@/src/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession(["STUDENT"]);
  const pathname = (await headers()).get("x-pathname") ?? "/alumno";

  return (
    <RoleShell
      title="Panel del estudiante"
      subtitle="Avance, exámenes y certificados en un solo lugar."
      navItems={[
        { href: "/alumno", label: "Resumen" },
        { href: "/alumno/certificados", label: "Certificados" },
        { href: "/alumno/perfil", label: "Perfil" },
      ]}
      currentPath={pathname}
      userName={`${session.user.firstName} ${session.user.lastName}`}
      roleLabel="Estudiante"
    >
      {children}
    </RoleShell>
  );
}
