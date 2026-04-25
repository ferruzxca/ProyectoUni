import { notFound } from "next/navigation";
import { Card } from "@/src/components/ui/card";
import { submitCourseExamAction } from "@/src/modules/exams/actions";
import { requireSession } from "@/src/modules/auth/session";
import { getStudentCourseRuntime } from "@/src/server/queries/courses";
import { resolveAttemptLimit } from "@/src/server/services/exam-service";

export default async function StudentExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession(["STUDENT"]);
  const { slug } = await params;
  const query = (await searchParams) ?? {};
  const runtime = await getStudentCourseRuntime(session.user.id, slug);

  if (!runtime?.course.exam) {
    notFound();
  }

  const exam = runtime.course.exam;
  const usedAttempts = exam.attempts.length;
  const maxAttempts = resolveAttemptLimit({
    examOverride: exam.maxAttemptsOverride,
  });
  const blockedByAttempts =
    usedAttempts >= maxAttempts && runtime.result !== "PASSED";

  return (
    <div className="space-y-6">
      {query.result ? (
        <Card className="space-y-2">
          <h2 className="text-2xl font-semibold">
            {query.result === "passed" ? "Examen aprobado" : "Examen reprobado"}
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Calificación: {String(query.score ?? "-")}/100
          </p>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Intentos restantes: {String(query.remaining ?? "0")}
          </p>
        </Card>
      ) : null}

      <Card className="space-y-4">
        <h2 className="text-3xl font-semibold">Examen final: {runtime.course.title}</h2>
        <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
          Debes obtener mínimo {exam.passingScore}/100. Intentos usados: {usedAttempts} de {maxAttempts}.
        </p>
      </Card>

      {runtime.progressPercent < 100 ? (
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Completa todas las lecciones antes de presentar el examen.
          </p>
        </Card>
      ) : blockedByAttempts ? (
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Ya agotaste los intentos configurados para este curso.
          </p>
        </Card>
      ) : (
        <form action={submitCourseExamAction} className="space-y-4">
          <input type="hidden" name="enrollmentId" value={runtime.id} />
          <input type="hidden" name="courseSlug" value={slug} />
          {exam.questions.map((question) => (
            <Card key={question.id} className="space-y-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                  Pregunta {question.position}
                </p>
                <h3 className="mt-2 text-xl font-semibold">{question.prompt}</h3>
              </div>
              <div className="grid gap-3">
                {question.options.map((option) => (
                  <label
                    key={option.id}
                    className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3 text-sm"
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.id}
                      required
                      className="mt-1"
                    />
                    <span>{option.text}</span>
                  </label>
                ))}
              </div>
            </Card>
          ))}
          <button
            type="submit"
            className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
          >
            Enviar examen
          </button>
        </form>
      )}
    </div>
  );
}
