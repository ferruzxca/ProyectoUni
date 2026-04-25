import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { createApkVersionAction } from "@/src/modules/apk/actions";
import { getAdminApkData } from "@/src/server/queries/admin";
import { formatDate } from "@/src/lib/utils";

export default async function AdminApkPage() {
  const versions = await getAdminApkData();

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card className="space-y-4">
        <h2 className="text-2xl font-semibold">Publicar versión APK</h2>
        <form action={createApkVersionAction} className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="version" placeholder="1.0.0" required />
            <Input name="versionCode" type="number" min={1} defaultValue={100} required />
          </div>
          <Input name="releaseDate" type="date" required />
          <Textarea name="notes" placeholder="Notas de versión" required />
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="apkFile" type="file" />
            <Input name="externalUrl" placeholder="o URL externa" />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" name="isActive" defaultChecked />
            Marcar como versión activa
          </label>
          <button
            type="submit"
            className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
          >
            Publicar versión
          </button>
        </form>
      </Card>
      <Card className="space-y-4">
        <h2 className="text-2xl font-semibold">Historial de versiones</h2>
        {versions.map((version) => (
          <div key={version.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <p className="font-semibold">{version.version}</p>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                {version.isActive ? "Activa" : "Histórica"}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Código {version.versionCode} · {formatDate(version.releaseDate)}
            </p>
            <p className="mt-2 text-sm leading-7 text-[var(--color-ink-muted)]">{version.notes}</p>
          </div>
        ))}
      </Card>
    </div>
  );
}
