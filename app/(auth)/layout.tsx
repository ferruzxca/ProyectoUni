import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <div className="container-shell flex min-h-screen items-center justify-center py-10">
        <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="panel-surface mask-grid relative overflow-hidden rounded-[36px] p-8 md:p-12">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/5 via-transparent to-[var(--color-accent)]/8" />
            <div className="relative space-y-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--color-ink-muted)]">
                Campus Elevate LMS
              </p>
              <h1 className="max-w-2xl text-5xl font-semibold leading-tight text-balance">
                Plataforma seria, escalable y pensada para formación con impacto real.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-[var(--color-ink-muted)]">
                Cursos con seguimiento, evaluación final, certificación automática y
                paneles operativos para cada rol del ecosistema educativo.
              </p>
              <div className="grid gap-4 text-sm text-[var(--color-ink-muted)] md:grid-cols-3">
                <div className="rounded-3xl bg-[var(--color-surface-elevated)] p-4">
                  6 videos obligatorios por curso
                </div>
                <div className="rounded-3xl bg-[var(--color-surface-elevated)] p-4">
                  Examen final de 10 preguntas
                </div>
                <div className="rounded-3xl bg-[var(--color-surface-elevated)] p-4">
                  Certificados PDF automáticos
                </div>
              </div>
              <Link href="/" className="inline-flex text-sm font-semibold text-[var(--color-primary)]">
                Volver al sitio público
              </Link>
            </div>
          </section>
          <section className="panel-surface rounded-[36px] p-8 md:p-10">{children}</section>
        </div>
      </div>
    </div>
  );
}
