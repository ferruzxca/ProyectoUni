import { DataTable } from "@/src/components/ui/data-table";
import { Select } from "@/src/components/ui/select";
import { updateCourseStatusByAdminAction } from "@/src/modules/courses/actions";
import { getAdminCourses } from "@/src/server/queries/admin";

export default async function AdminCoursesPage() {
  const courses = await getAdminCourses();

  return (
    <div className="space-y-6">
      <div className="panel-surface rounded-[30px] p-6">
        <h2 className="text-3xl font-semibold">Gobierno de cursos</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Supervisa estados editoriales, completitud académica y volumen de inscripciones.
        </p>
      </div>
      <DataTable
        headers={["Curso", "Profesor", "Completitud", "Inscritos", "Estado"]}
        rows={courses.map((course) => [
          <div key={`${course.id}-title`}>
            <p className="font-semibold">{course.title}</p>
            <p className="text-sm text-[var(--color-ink-muted)]">{course.category.name}</p>
          </div>,
          course.teacher.name,
          `${course.videos.length}/6 videos · ${course.exam?.questions.length ?? 0}/10 preguntas`,
          course.enrollments.length,
          <form key={`${course.id}-form`} action={updateCourseStatusByAdminAction} className="grid gap-2">
            <input type="hidden" name="courseId" value={course.id} />
            <Select name="status" defaultValue={course.status}>
              <option value="DRAFT">DRAFT</option>
              <option value="IN_REVIEW">IN_REVIEW</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </Select>
            <button className="rounded-xl bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white">
              Guardar
            </button>
          </form>,
        ])}
      />
    </div>
  );
}
