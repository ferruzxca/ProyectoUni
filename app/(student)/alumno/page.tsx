import Link from "next/link";
import Image from "next/image";
import { Card } from "@/src/components/ui/card";
import { Progress } from "@/src/components/ui/progress";
import { StatCard } from "@/src/components/dashboards/stat-card";
import { requireSession } from "@/src/modules/auth/session";
import { getStudentDashboard } from "@/src/server/queries/dashboard";
import { assetRoutePath } from "@/src/lib/storage";

export default async function StudentDashboardPage() {
  const session = await requireSession(["STUDENT"]);
  const data = await getStudentDashboard(session.user.id);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Cursos inscritos" value={data.stats.enrolled} />
        <StatCard label="Cursos completados" value={data.stats.completed} />
        <StatCard label="Pendientes" value={data.stats.pending} />
        <StatCard label="Certificados" value={data.stats.certificates} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Tus cursos recientes</h2>
          <div className="grid gap-4">
            {data.recentCourses.map((enrollment) => (
              <Link
                key={enrollment.id}
                href={`/alumno/cursos/${enrollment.course.slug}`}
                className="rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4"
              >
                <div className="grid gap-4 md:grid-cols-[140px_1fr] md:items-center">
                  <div className="overflow-hidden rounded-2xl">
                    {enrollment.course.coverAsset ? (
                      <Image
                        src={assetRoutePath(enrollment.course.coverAsset.id)}
                        alt={enrollment.course.title}
                        width={640}
                        height={360}
                        unoptimized
                        className="h-28 w-full object-cover"
                      />
                    ) : (
                      <div className="mask-grid h-28 bg-[var(--color-surface-strong)]" />
                    )}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xl font-semibold">{enrollment.course.title}</h3>
                      <p className="text-sm text-[var(--color-ink-muted)]">
                        {enrollment.course.teacher.name}
                      </p>
                    </div>
                    <Progress value={enrollment.progressPercent} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Actividad reciente</h2>
          <div className="space-y-3">
            {data.notifications.map((notification) => (
              <div
                key={notification.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4"
              >
                <p className="text-sm font-semibold">{notification.title}</p>
                <p className="mt-2 text-sm leading-7 text-[var(--color-ink-muted)]">
                  {notification.body}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
