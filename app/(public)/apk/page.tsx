import Link from "next/link";
import { AlertTriangle, Download, ShieldCheck } from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { assetRoutePath } from "@/src/lib/storage";
import { formatDate } from "@/src/lib/utils";
import { db } from "@/src/lib/db";

export default async function ApkPage() {
  const [apkVersion, noticeSetting] = await Promise.all([
    db.apkVersion.findFirst({
      where: { isActive: true },
      include: { asset: true },
      orderBy: { releaseDate: "desc" },
    }),
    db.platformSetting.findUnique({
      where: { key: "apkSecurityNotice" },
    }),
  ]);

  const downloadUrl = apkVersion?.externalUrl
    ? apkVersion.externalUrl
    : apkVersion?.asset
      ? assetRoutePath(apkVersion.asset.id)
      : null;

  return (
    <div className="container-shell space-y-10 py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-start">
        <div className="space-y-5">
          <Badge>Android APK</Badge>
          <h1 className="text-5xl font-semibold text-balance">
            Descarga la app Android con instrucciones claras de instalación.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-[var(--color-ink-muted)]">
            Esta sección está diseñada para usuarios que ingresan desde móvil y necesitan una ruta simple para instalar la app institucional fuera de Play Store.
          </p>
          {downloadUrl ? (
            <Link href={downloadUrl}>
              <Button size="lg">
                <Download className="size-4" />
                Descargar APK actual
              </Button>
            </Link>
          ) : (
            <Button size="lg" disabled>
              APK no disponible
            </Button>
          )}
        </div>
        <Card className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
            Versión activa
          </p>
          {apkVersion ? (
            <>
              <h2 className="text-3xl font-semibold">{apkVersion.version}</h2>
              <p className="text-sm leading-7 text-[var(--color-ink-muted)]">{apkVersion.notes}</p>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-[var(--color-surface-strong)] p-4">
                  <p className="text-sm text-[var(--color-ink-muted)]">Fecha</p>
                  <p className="mt-1 font-semibold">{formatDate(apkVersion.releaseDate)}</p>
                </div>
                <div className="rounded-2xl bg-[var(--color-surface-strong)] p-4">
                  <p className="text-sm text-[var(--color-ink-muted)]">Código</p>
                  <p className="mt-1 font-semibold">{apkVersion.versionCode}</p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">
              No hay una versión activa publicada todavía.
            </p>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <ShieldCheck className="size-7 text-[var(--color-primary)]" />
          <h2 className="mt-4 text-2xl font-semibold">Instalación recomendada</h2>
          <ol className="mt-4 space-y-3 text-sm leading-7 text-[var(--color-ink-muted)]">
            <li>1. Descarga el archivo APK desde esta página.</li>
            <li>2. Abre el archivo desde la notificación o carpeta de descargas.</li>
            <li>3. Si Android lo solicita, habilita la instalación de fuentes permitidas para Chrome.</li>
            <li>4. Instala y abre la aplicación.</li>
            <li>5. Inicia sesión con la misma cuenta del LMS web.</li>
          </ol>
        </Card>
        <Card>
          <AlertTriangle className="size-7 text-[var(--color-accent)]" />
          <h2 className="mt-4 text-2xl font-semibold">Aviso de seguridad</h2>
          <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">
            {String((noticeSetting?.valueJson as { text?: string } | null)?.text ?? "Instala únicamente archivos distribuidos por la institución.")}
          </p>
        </Card>
      </div>
    </div>
  );
}
