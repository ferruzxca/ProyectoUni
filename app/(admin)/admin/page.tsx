import { Card } from "@/src/components/ui/card";
import { StatCard } from "@/src/components/dashboards/stat-card";
import { BarChart } from "@/src/components/charts/bar-chart";
import { LineChart } from "@/src/components/charts/line-chart";
import { getAdminDashboard } from "@/src/server/queries/dashboard";

export default async function AdminDashboardPage() {
  const data = await getAdminDashboard();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Usuarios" value={data.stats.totalUsers} />
        <StatCard label="Estudiantes" value={data.stats.totalStudents} />
        <StatCard label="Profesores" value={data.stats.totalTeachers} />
        <StatCard label="Cursos" value={data.stats.totalCourses} />
        <StatCard label="Publicados" value={data.stats.publishedCourses} />
        <StatCard label="Borradores" value={data.stats.draftCourses} />
        <StatCard label="Certificados" value={data.stats.certificates} />
        <StatCard label="Aprobaciones" value={data.stats.passedAttempts} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-semibold">Crecimiento de usuarios</h2>
          <LineChart data={data.growth.users} />
        </Card>
        <Card>
          <h2 className="text-2xl font-semibold">Crecimiento de cursos</h2>
          <BarChart data={data.growth.courses} />
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Ranking de cursos</h2>
          {data.rankingCourses.map((course) => (
            <div
              key={course.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
            >
              <p className="font-semibold">{course.title}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {course.enrollments.length} inscritos · {course.teacher.name}
              </p>
            </div>
          ))}
        </Card>
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Profesores con más actividad</h2>
          {data.rankingTeachers.map((teacher) => (
            <div
              key={teacher.name}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
            >
              <p className="font-semibold">{teacher.name}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {teacher.totalCourses} cursos · {teacher.totalStudents} alumnos
              </p>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
