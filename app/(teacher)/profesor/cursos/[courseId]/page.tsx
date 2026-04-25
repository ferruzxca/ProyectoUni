import { notFound } from "next/navigation";
import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Select } from "@/src/components/ui/select";
import { Textarea } from "@/src/components/ui/textarea";
import {
  addCourseResourceAction,
  publishCourseAction,
  saveCourseVideoAction,
  saveExamQuestionAction,
  updateCourseDetailsAction,
} from "@/src/modules/courses/actions";
import { requireSession } from "@/src/modules/auth/session";
import { validateCourseForPublication } from "@/src/server/services/course-service";
import { getTeacherCourseEditor } from "@/src/server/queries/courses";
import { db } from "@/src/lib/db";

export default async function TeacherCourseEditorPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const session = await requireSession(["TEACHER"]);
  const { courseId } = await params;
  const [course, categories, validation] = await Promise.all([
    getTeacherCourseEditor(courseId, session.user.id),
    db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    validateCourseForPublication(courseId),
  ]);

  if (!course) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-3xl font-semibold">{course.title}</h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Estado actual: {course.status}
            </p>
          </div>
          <form action={publishCourseAction}>
            <input type="hidden" name="courseId" value={course.id} />
            <button
              type="submit"
              className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
            >
              Publicar / enviar a revisión
            </button>
          </form>
        </div>
        {!validation.isValid ? (
          <div className="rounded-[24px] bg-amber-50 px-5 py-4 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            <p className="font-semibold">No se puede publicar todavía:</p>
            <ul className="mt-2 list-disc pl-5">
              {validation.issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-[24px] bg-emerald-50 px-5 py-4 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
            El curso cumple requisitos mínimos de publicación.
          </p>
        )}
      </Card>

      <Card className="space-y-4">
        <h3 className="text-2xl font-semibold">Información general</h3>
        <form action={updateCourseDetailsAction} className="grid gap-4">
          <input type="hidden" name="courseId" value={course.id} />
          <div className="space-y-2">
            <label className="text-sm font-semibold">Título</label>
            <Input name="title" defaultValue={course.title} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Descripción breve</label>
            <Textarea name="shortDescription" defaultValue={course.shortDescription} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Descripción larga</label>
            <Textarea name="longDescription" defaultValue={course.longDescription} required />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Duración</label>
              <Input
                name="durationMinutes"
                type="number"
                defaultValue={course.durationMinutes}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Categoría</label>
              <Select name="categoryId" defaultValue={course.categoryId} required>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Subir portada</label>
              <Input name="coverFile" type="file" accept="image/*" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">o usar URL pública</label>
              <Input name="coverUrl" placeholder="https://..." />
            </div>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              name="sequentialAccessEnabled"
              defaultChecked={course.sequentialAccessEnabled}
            />
            Bloqueo secuencial de lecciones
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" name="featured" defaultChecked={course.featured} />
            Marcar como destacado
          </label>
          <button
            type="submit"
            className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
          >
            Guardar información
          </button>
        </form>
      </Card>

      <Card className="space-y-5">
        <h3 className="text-2xl font-semibold">Videos obligatorios</h3>
        <div className="space-y-5">
          {[1, 2, 3, 4, 5, 6].map((position) => {
            const video = course.videos.find((item) => item.position === position);
            return (
              <form
                key={position}
                action={saveCourseVideoAction}
                className="rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-5"
              >
                <input type="hidden" name="courseId" value={course.id} />
                <input type="hidden" name="position" value={position} />
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Video {position}</label>
                    <Input
                      name="title"
                      defaultValue={
                        video?.title ??
                        (position === 1
                          ? "Introducción"
                          : position === 6
                            ? "Cierre / conclusión"
                            : `Video ${position}`)
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Descripción</label>
                    <Textarea name="description" defaultValue={video?.description ?? ""} />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Subir archivo de video</label>
                      <Input name="videoFile" type="file" accept="video/*" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">o URL externa de video</label>
                      <Input name="videoUrl" placeholder="https://..." />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Miniatura</label>
                      <Input name="thumbnailFile" type="file" accept="image/*" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Duración (segundos)</label>
                      <Input
                        name="durationSeconds"
                        type="number"
                        defaultValue={video?.durationSeconds ?? 600}
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
                  >
                    Guardar video {position}
                  </button>
                </div>
              </form>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-4">
        <h3 className="text-2xl font-semibold">Materiales descargables</h3>
        <form action={addCourseResourceAction} className="grid gap-4">
          <input type="hidden" name="courseId" value={course.id} />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Título</label>
              <Input name="title" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Descripción</label>
              <Input name="description" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Archivo</label>
              <Input name="resourceFile" type="file" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">o URL externa</label>
              <Input name="resourceUrl" placeholder="https://..." />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
          >
            Agregar material
          </button>
        </form>
        <div className="space-y-3">
          {course.resources.map((resource) => (
            <div
              key={resource.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
            >
              <p className="font-semibold">{resource.title}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">{resource.description}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-5">
        <h3 className="text-2xl font-semibold">Examen final de 10 preguntas</h3>
        <div className="space-y-5">
          {Array.from({ length: 10 }, (_, index) => index + 1).map((position) => {
            const question = course.exam?.questions.find((item) => item.position === position);
            const options = question?.options.sort((a, b) => a.position - b.position) ?? [];
            const correctOption = options.find((option) => option.isCorrect)?.position ?? 1;

            return (
              <form
                key={position}
                action={saveExamQuestionAction}
                className="rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-5"
              >
                <input type="hidden" name="courseId" value={course.id} />
                <input type="hidden" name="position" value={position} />
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Pregunta {position}</label>
                    <Textarea name="prompt" defaultValue={question?.prompt ?? ""} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Explicación</label>
                    <Textarea
                      name="explanation"
                      defaultValue={question?.explanation ?? ""}
                    />
                  </div>
                  {[1, 2, 3, 4].map((optionPosition) => (
                    <div key={optionPosition} className="space-y-2">
                      <label className="text-sm font-semibold">Opción {optionPosition}</label>
                      <Input
                        name={`option${optionPosition}`}
                        defaultValue={options[optionPosition - 1]?.text ?? ""}
                        required
                      />
                    </div>
                  ))}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Opción correcta</label>
                    <Select name="correctOption" defaultValue={String(correctOption)}>
                      <option value="1">Opción 1</option>
                      <option value="2">Opción 2</option>
                      <option value="3">Opción 3</option>
                      <option value="4">Opción 4</option>
                    </Select>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
                  >
                    Guardar pregunta {position}
                  </button>
                </div>
              </form>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-4">
        <h3 className="text-2xl font-semibold">Alumnos inscritos</h3>
        <div className="grid gap-3">
          {course.enrollments.map((enrollment) => (
            <div
              key={enrollment.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
            >
              <p className="font-semibold">{enrollment.student.name}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                Progreso {Math.round(enrollment.progressPercent)}% · Resultado {enrollment.result}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
