import { headers } from "next/headers";
import { RoleShell } from "@/src/components/layout/role-shell";
import { requireSession } from "@/src/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession(["SUPER_ADMIN"]);
  const pathname = (await headers()).get("x-pathname") ?? "/admin";

  return (
    <RoleShell
      title="Super administración"
      subtitle="Control operativo, métricas globales y gobierno de la plataforma."
      navItems={[
        { href: "/admin", label: "Dashboard" },
        { href: "/admin/usuarios", label: "Usuarios" },
        { href: "/admin/cursos", label: "Cursos" },
        { href: "/admin/categorias", label: "Categorías" },
        { href: "/admin/certificados", label: "Certificados" },
        { href: "/admin/sitio", label: "Sitio" },
        { href: "/admin/apk", label: "APK" },
        { href: "/admin/logs", label: "Logs" },
      ]}
      currentPath={pathname}
      userName={`${session.user.firstName} ${session.user.lastName}`}
      roleLabel="Super Admin"
    >
      {children}
    </RoleShell>
  );
}
