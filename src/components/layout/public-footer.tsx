import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface-elevated)]">
      <div className="container-shell grid gap-8 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-3">
          <h3 className="text-xl font-semibold">Campus Elevate LMS</h3>
          <p className="max-w-xl text-sm leading-7 text-[var(--color-ink-muted)]">
            Plataforma educativa premium con rutas de aprendizaje, exámenes finales,
            certificados automáticos y paneles operativos para estudiantes,
            profesores y administración.
          </p>
        </div>
        <div className="space-y-3 text-sm text-[var(--color-ink-muted)]">
          <p className="font-semibold text-[var(--color-ink)]">Navegación</p>
          <Link href="/cursos" className="block">
            Catálogo
          </Link>
          <Link href="/apk" className="block">
            Descargar APK
          </Link>
          <Link href="/contacto" className="block">
            Contacto
          </Link>
        </div>
        <div className="space-y-3 text-sm text-[var(--color-ink-muted)]">
          <p className="font-semibold text-[var(--color-ink)]">Acceso</p>
          <Link href="/iniciar-sesion" className="block">
            Iniciar sesión
          </Link>
          <Link href="/registro" className="block">
            Crear cuenta
          </Link>
        </div>
      </div>
    </footer>
  );
}
