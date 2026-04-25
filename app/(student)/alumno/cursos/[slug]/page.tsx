import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileCheck2, Lock, PlayCircle } from "lucide-react";
import { Card } from "@/src/components/ui/card";
import { Progress } from "@/src/components/ui/progress";
import { VideoProgressPlayer } from "@/src/components/courses/video-progress-player";
import { requireSession } from "@/src/modules/auth/session";
import { getStudentCourseRuntime } from "@/src/server/queries/courses";
import { assetRoutePath } from "@/src/lib/storage";
import { formatPercent } from "@/src/lib/utils";

export default async function StudentCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession(["STUDENT"]);
  const { slug } = await params;
  const query = (await searchParams) ?? {};
  const selectedLessonParam =
    typeof query.lesson === "string" ? Number(query.lesson) : null;

  const enrollment = await getStudentCourseRuntime(session.user.id, slug);
  if (!enrollment) {
    notFound();
  }

  const progressMap = new Map(
    enrollment.lessonProgress.map((item) => [item.courseVideoId, item]),
  );

  const lessons = enrollment.course.videos.map((video) => {
    const progress = progressMap.get(video.id);
    const unlocked =
      !enrollment.course.sequentialAccessEnabled ||
      video.position === 1 ||
      enrollment.course.videos
        .filter((candidate) => candidate.position < video.position)
        .every((candidate) => (progressMap.get(candidate.id)?.progressPercent ?? 0) >= 100);

    return {
      ...video,
      unlocked,
      progressPercent: progress?.progressPercent ?? 0,
      lastPositionSeconds: progress?.lastPositionSeconds ?? 0,
    };
  });

  const selectedLesson =
    lessons.find(
      (lesson) =>
        lesson.position === selectedLessonParam && lesson.unlocked,
    ) ??
    lessons.find((lesson) => lesson.unlocked && lesson.progressPercent < 100) ??
    lessons[0];

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold">{enrollment.course.title}</h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Progreso general: {formatPercent(enrollment.progressPercent)}
            </p>
          </div>
          <div className="w-full max-w-xs">
            <Progress value={enrollment.progressPercent} />
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <Card className="space-y-4">
            {selectedLesson ? (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                    Lección {selectedLesson.position}
                  </p>
                  <h3 className="text-2xl font-semibold">{selectedLesson.title}</h3>
                </div>
                <VideoProgressPlayer
                  lessonId={selectedLesson.id}
                  src={assetRoutePath(selectedLesson.assetId)}
                  initialTime={selectedLesson.lastPositionSeconds}
                />
              </>
            ) : (
              <p className="text-sm text-[var(--color-ink-muted)]">
                Aún no hay lecciones disponibles.
              </p>
            )}
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold">Materiales descargables</h3>
              <Download className="size-5 text-[var(--color-primary)]" />
            </div>
            <div className="space-y-3">
              {enrollment.course.resources.map((resource) => (
                <Link
                  key={resource.id}
                  href={assetRoutePath(resource.asset.id)}
                  className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{resource.title}</p>
                    <p className="text-sm text-[var(--color-ink-muted)]">{resource.description}</p>
                  </div>
                  <Download className="size-4 text-[var(--color-primary)]" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="space-y-4">
            <h3 className="text-2xl font-semibold">Clases</h3>
            <div className="space-y-3">
              {lessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={lesson.unlocked ? `?lesson=${lesson.position}` : "#"}
                  className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    {lesson.unlocked ? (
                      <PlayCircle className="size-5 text-[var(--color-primary)]" />
                    ) : (
                      <Lock className="size-5 text-[var(--color-ink-muted)]" />
                    )}
                    <div>
                      <p className="font-semibold">Lección {lesson.position}</p>
                      <p className="text-sm text-[var(--color-ink-muted)]">{lesson.title}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[var(--color-ink-muted)]">
                    {formatPercent(lesson.progressPercent)}
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="size-5 text-[var(--color-primary)]" />
              <h3 className="text-2xl font-semibold">Examen final</h3>
            </div>
            <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
              Debes lograr al menos 80/100 para acreditar y generar tu certificado.
            </p>
            <Link href={`/alumno/cursos/${slug}/examen`}>
              <button
                className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                disabled={enrollment.progressPercent < 100}
              >
                {enrollment.progressPercent < 100
                  ? "Completa el curso para habilitar el examen"
                  : "Presentar examen"}
              </button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
