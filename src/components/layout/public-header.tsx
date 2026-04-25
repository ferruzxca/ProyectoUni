import Link from "next/link";
import { BookOpen, Download, GraduationCap } from "lucide-react";
import { getCurrentSession } from "@/src/modules/auth/session";
import { roleDashboardRoute } from "@/src/lib/navigation";
import { ThemeToggle } from "@/src/components/layout/theme-toggle";
import { Button } from "@/src/components/ui/button";

export async function PublicHeader() {
  const session = await getCurrentSession();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-surface-elevated)_88%,transparent)] backdrop-blur-xl">
      <div className="container-shell flex h-18 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-[var(--color-primary)] text-white shadow-sm">
            <GraduationCap className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--color-ink-muted)]">
              Campus Elevate
            </p>
            <p className="text-lg font-semibold text-[var(--color-ink)]">LMS Premium</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--color-ink-muted)] md:flex">
          <Link href="/cursos">Cursos</Link>
          <Link href="/apk">APK Android</Link>
          <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
          <Link href="/contacto">Contacto</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {session?.user ? (
            <Link href={roleDashboardRoute(session.user.role)}>
              <Button size="sm">Ir a mi panel</Button>
            </Link>
          ) : (
            <>
              <Link href="/iniciar-sesion" className="hidden md:block">
                <Button variant="ghost" size="sm">
                  Iniciar sesión
                </Button>
              </Link>
              <Link href="/registro">
                <Button size="sm">
                  <BookOpen className="size-4" />
                  Crear cuenta
                </Button>
              </Link>
            </>
          )}
          <Link href="/apk" className="hidden md:block">
            <Button variant="outline" size="sm">
              <Download className="size-4" />
              APK
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
