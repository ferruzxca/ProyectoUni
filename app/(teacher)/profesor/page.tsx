import Link from "next/link";
import { Card } from "@/src/components/ui/card";
import { StatCard } from "@/src/components/dashboards/stat-card";
import { requireSession } from "@/src/modules/auth/session";
import { getTeacherDashboard } from "@/src/server/queries/dashboard";

export default async function TeacherDashboardPage() {
  const session = await requireSession(["TEACHER"]);
  const data = await getTeacherDashboard(session.user.id);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Cursos creados" value={data.stats.totalCourses} />
        <StatCard label="Alumnos inscritos" value={data.stats.totalStudents} />
        <StatCard label="Promedio aprobación" value={`${data.stats.approvalsAverage}%`} />
        <StatCard label="Cursos publicados" value={data.stats.publishedCourses} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Cursos más vistos</h2>
          <div className="grid gap-4">
            {data.topCourses.map((course) => (
              <Link
                key={course.id}
                href={`/profesor/cursos/${course.id}`}
                className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4"
              >
                <h3 className="text-xl font-semibold">{course.title}</h3>
                <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                  {course.enrollments.length} alumnos · estado {course.status}
                </p>
              </Link>
            ))}
          </div>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Actividad reciente</h2>
          <div className="space-y-3">
            {data.activity.map((attempt) => (
              <div
                key={attempt.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4"
              >
                <p className="font-semibold">{attempt.exam.course.title}</p>
                <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                  Intento {attempt.attemptNumber} · {attempt.score}/100 · {attempt.status}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
