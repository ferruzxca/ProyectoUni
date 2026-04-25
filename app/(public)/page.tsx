import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Download, ShieldCheck, Sparkles, Users2 } from "lucide-react";
import { CourseCard } from "@/src/components/courses/course-card";
import { SectionHeading } from "@/src/components/layout/section-heading";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { assetRoutePath } from "@/src/lib/storage";
import { getHomePageData } from "@/src/server/queries/public";

export default async function HomePage() {
  const data = await getHomePageData();
  const primaryBanner = data.banners[0];

  return (
    <div className="space-y-24 pb-20">
      <section className="container-shell pt-10">
        <div className="panel-surface relative overflow-hidden rounded-[40px] px-6 py-14 md:px-10 md:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(240,143,54,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(3,90,75,0.18),transparent_26%)]" />
          <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="space-y-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-ink-muted)]">
                <Sparkles className="size-4 text-[var(--color-accent)]" />
                LMS Premium listo para producción
              </span>
              <div className="space-y-4">
                <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-balance md:text-6xl">
                  Formación profesional con control académico, métricas reales y experiencia premium.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-[var(--color-ink-muted)]">
                  Gestiona cursos con video, exámenes finales, certificados PDF automáticos y paneles separados para alumnos, profesores y super administración.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/cursos">
                  <Button size="lg">
                    Ver catálogo
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
                <Link href="/apk">
                  <Button variant="outline" size="lg">
                    <Download className="size-4" />
                    Descargar APK
                  </Button>
                </Link>
              </div>
              <div className="grid gap-4 text-sm md:grid-cols-3">
                <Card>
                  <p className="text-3xl font-semibold">{data.totalCourses}</p>
                  <p className="mt-2 text-[var(--color-ink-muted)]">cursos publicados</p>
                </Card>
                <Card>
                  <p className="text-3xl font-semibold">{data.totalStudents}</p>
                  <p className="mt-2 text-[var(--color-ink-muted)]">estudiantes activos</p>
                </Card>
                <Card>
                  <p className="text-3xl font-semibold">80%</p>
                  <p className="mt-2 text-[var(--color-ink-muted)]">mínimo aprobatorio</p>
                </Card>
              </div>
            </div>
            <div className="space-y-5">
              <div className="panel-surface overflow-hidden rounded-[32px] p-4">
                {primaryBanner?.imageAsset ? (
                  <Image
                    src={assetRoutePath(primaryBanner.imageAsset.id)}
                    alt={primaryBanner.title}
                    width={1200}
                    height={720}
                    unoptimized
                    className="h-72 w-full rounded-[28px] object-cover"
                  />
                ) : (
                  <div className="mask-grid h-72 rounded-[28px] bg-[var(--color-surface-strong)]" />
                )}
              </div>
              {primaryBanner ? (
                <Card>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                    Destacado
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">{primaryBanner.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
                    {primaryBanner.subtitle}
                  </p>
                </Card>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell grid gap-5 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Operación segura",
            text: "RBAC, validación de formularios, manejo de secretos y descargas controladas.",
          },
          {
            icon: Users2,
            title: "Experiencia por rol",
            text: "Cada panel está diseñado para la tarea real de estudiantes, docentes y administración.",
          },
          {
            icon: CheckCircle2,
            title: "Certificación automática",
            text: "El sistema emite PDFs con folio único al aprobar el examen final.",
          },
        ].map((item) => (
          <Card key={item.title}>
            <item.icon className="size-9 text-[var(--color-primary)]" />
            <h3 className="mt-4 text-2xl font-semibold">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">{item.text}</p>
          </Card>
        ))}
      </section>

      <section className="container-shell space-y-8">
        <SectionHeading
          eyebrow="Catálogo"
          title="Cursos destacados para lanzar la plataforma con credibilidad"
          description="El catálogo público muestra cursos reales con profesor asignado, duración estimada, categoría, progreso y estructura académica completa."
        />
        <div className="grid gap-6 lg:grid-cols-3">
          {data.featuredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionHeading
          eyebrow="Profesores"
          title="Instructores con identidad visible y paneles operativos"
          description="Cada profesor gestiona cursos, estudiantes, resultados, materiales y rendimiento general desde un entorno dedicado."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {data.teachers.map((teacher) => (
            <Card key={teacher.id}>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                Profesor
              </p>
              <h3 className="mt-2 text-2xl font-semibold">{teacher.name}</h3>
              <p className="mt-2 text-sm font-semibold text-[var(--color-primary)]">
                {teacher.teacherProfile?.headline}
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
                {teacher.teacherProfile?.bio}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="container-shell">
        <div className="grid gap-6 rounded-[36px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-8 md:grid-cols-[1fr_0.9fr] md:p-10">
          <div className="space-y-4">
            <SectionHeading
              eyebrow="APK Android"
              title="Instalación móvil clara y visible desde el sitio"
              description="El administrador puede actualizar la versión, notas de lanzamiento y archivo APK o enlace externo sin tocar código."
            />
            {data.apkVersion ? (
              <div className="rounded-[28px] bg-[var(--color-surface-strong)] p-5 text-sm text-[var(--color-ink-muted)]">
                <p className="font-semibold text-[var(--color-ink)]">
                  Versión actual: {data.apkVersion.version}
                </p>
                <p className="mt-2 leading-7">{data.apkVersion.notes}</p>
              </div>
            ) : null}
          </div>
          <Card>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Descarga segura
            </p>
            <h3 className="mt-3 text-2xl font-semibold">Guía directa para Chrome en Android</h3>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-[var(--color-ink-muted)]">
              <li>1. Descarga la APK desde la sección pública.</li>
              <li>2. Abre el archivo desde la barra de descargas de Chrome.</li>
              <li>3. Si Android lo solicita, habilita instalación de fuentes permitidas.</li>
              <li>4. Instala y accede con las mismas credenciales de la plataforma web.</li>
            </ul>
            <Link href="/apk" className="mt-6 inline-flex">
              <Button>Ir a descarga Android</Button>
            </Link>
          </Card>
        </div>
      </section>

      <section className="container-shell space-y-8">
        <SectionHeading
          eyebrow="Preguntas frecuentes"
          title="Mensajes claros para alumnos, docentes y administración"
        />
        <div className="grid gap-4">
          {data.faqs.map((faq) => (
            <Card key={faq.question}>
              <h3 className="text-xl font-semibold">{faq.question}</h3>
              <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
                {faq.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
