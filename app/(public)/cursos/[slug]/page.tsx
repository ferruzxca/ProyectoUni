import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock3, Download, GraduationCap, PlayCircle } from "lucide-react";
import { getCurrentSession } from "@/src/modules/auth/session";
import { enrollInCourseAction } from "@/src/modules/courses/actions";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { Progress } from "@/src/components/ui/progress";
import { assetRoutePath } from "@/src/lib/storage";
import { formatDuration } from "@/src/lib/utils";
import { getPublicCourseBySlug } from "@/src/server/queries/public";
import { db } from "@/src/lib/db";

export default async function PublicCourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, session] = await Promise.all([
    getPublicCourseBySlug(slug),
    getCurrentSession(),
  ]);

  if (!course) {
    notFound();
  }

  const enrollment =
    session?.user.role === "STUDENT"
      ? await db.enrollment.findUnique({
          where: {
            courseId_studentId: {
              courseId: course.id,
              studentId: session.user.id,
            },
          },
        })
      : null;

  return (
    <div className="container-shell space-y-10 py-10">
      <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Badge>{course.category.name}</Badge>
            <Badge>{course.status}</Badge>
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-semibold text-balance">{course.title}</h1>
            <p className="max-w-3xl text-lg leading-8 text-[var(--color-ink-muted)]">
              {course.longDescription}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <Clock3 className="size-5 text-[var(--color-primary)]" />
              <p className="mt-3 text-sm text-[var(--color-ink-muted)]">Duración</p>
              <p className="mt-1 text-lg font-semibold">{formatDuration(course.durationMinutes)}</p>
            </Card>
            <Card>
              <PlayCircle className="size-5 text-[var(--color-primary)]" />
              <p className="mt-3 text-sm text-[var(--color-ink-muted)]">Lecciones</p>
              <p className="mt-1 text-lg font-semibold">{course.videos.length} obligatorias</p>
            </Card>
            <Card>
              <GraduationCap className="size-5 text-[var(--color-primary)]" />
              <p className="mt-3 text-sm text-[var(--color-ink-muted)]">Certificación</p>
              <p className="mt-1 text-lg font-semibold">80/100 para acreditar</p>
            </Card>
          </div>
          <Card>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Profesor asignado
            </p>
            <h2 className="mt-2 text-2xl font-semibold">{course.teacher.name}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
              Curso estructurado con 6 videos, materiales descargables y examen final de 10 preguntas.
            </p>
          </Card>
        </div>
        <div className="space-y-5">
          <div className="panel-surface overflow-hidden rounded-[32px]">
            {course.coverAsset ? (
              <Image
                src={assetRoutePath(course.coverAsset.id)}
                alt={course.title}
                width={1200}
                height={720}
                unoptimized
                className="h-80 w-full object-cover"
              />
            ) : (
              <div className="mask-grid h-80 bg-[var(--color-surface-strong)]" />
            )}
          </div>
          <Card>
            <p className="text-sm text-[var(--color-ink-muted)]">
              {course.enrollments.length} estudiantes inscritos actualmente.
            </p>
            {enrollment ? (
              <div className="mt-4 space-y-3">
                <Progress value={enrollment.progressPercent} />
                <Link href={`/alumno/cursos/${course.slug}`}>
                  <Button className="w-full">Continuar curso</Button>
                </Link>
              </div>
            ) : session?.user.role === "STUDENT" ? (
              <form action={enrollInCourseAction} className="mt-4">
                <input type="hidden" name="courseId" value={course.id} />
                <input type="hidden" name="courseSlug" value={course.slug} />
                <Button type="submit" className="w-full">
                  Inscribirme ahora
                </Button>
              </form>
            ) : (
              <div className="mt-4 space-y-3">
                <Link href={`/iniciar-sesion?callbackUrl=/cursos/${course.slug}`}>
                  <Button className="w-full">Inicia sesión para inscribirte</Button>
                </Link>
                <p className="text-sm text-[var(--color-ink-muted)]">
                  El examen final requiere completar todo el curso y lograr 80/100 o más.
                </p>
              </div>
            )}
          </Card>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Ruta de aprendizaje</h2>
          <div className="space-y-3">
            {course.videos.map((video) => (
              <div
                key={video.id}
                className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink-muted)]">
                    Lección {video.position}
                  </p>
                  <h3 className="text-lg font-semibold">{video.title}</h3>
                </div>
                <p className="text-sm text-[var(--color-ink-muted)]">{Math.round(video.durationSeconds / 60)} min</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Incluye</h2>
          <ul className="space-y-3 text-sm leading-7 text-[var(--color-ink-muted)]">
            <li>6 videos obligatorios en orden pedagógico.</li>
            <li>{course.resources.length} materiales descargables.</li>
            <li>Examen final de {course.exam?.questions.length ?? 0} preguntas.</li>
            <li>Certificado automático en PDF al aprobar.</li>
          </ul>
          {course.resources.length ? (
            <div className="space-y-2">
              {course.resources.map((resource) => (
                <div key={resource.id} className="flex items-center gap-2 text-sm font-semibold">
                  <Download className="size-4 text-[var(--color-primary)]" />
                  {resource.title}
                </div>
              ))}
            </div>
          ) : null}
        </Card>
      </section>
    </div>
  );
}
