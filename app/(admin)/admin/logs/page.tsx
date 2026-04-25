import { Card } from "@/src/components/ui/card";
import { getAdminLogs } from "@/src/server/queries/admin";
import { formatDateTime } from "@/src/lib/utils";

export default async function AdminLogsPage() {
  const logs = await getAdminLogs();

  return (
    <Card className="space-y-4">
      <h2 className="text-3xl font-semibold">Logs de actividad</h2>
      <div className="grid gap-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-semibold">{log.action}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">{formatDateTime(log.createdAt)}</p>
            </div>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              {log.actorUser?.name ?? "Sistema"} · {log.entityType} · {log.description}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
