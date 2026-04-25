import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { createBannerAction, upsertPlatformSettingAction } from "@/src/modules/admin/actions";
import { getAdminSiteData } from "@/src/server/queries/admin";

export default async function AdminSitePage() {
  const data = await getAdminSiteData();

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Nuevo banner</h2>
          <form action={createBannerAction} className="grid gap-4">
            <Input name="title" placeholder="Título" required />
            <Textarea name="subtitle" placeholder="Subtítulo" />
            <div className="grid gap-4 md:grid-cols-2">
              <Input name="ctaLabel" placeholder="Etiqueta CTA" />
              <Input name="ctaUrl" placeholder="/ruta-o-url" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Input name="sortOrder" type="number" min={1} defaultValue={1} />
              <Input name="imageFile" type="file" accept="image/*" />
            </div>
            <Input name="imageUrl" placeholder="o URL de imagen" />
            <button
              type="submit"
              className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
            >
              Crear banner
            </button>
          </form>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Configuraciones rápidas</h2>
          {data.settings.map((setting) => (
            <form key={setting.id} action={upsertPlatformSettingAction} className="grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4">
              <input type="hidden" name="key" value={setting.key} />
              <p className="font-semibold">{setting.key}</p>
              <Textarea
                name="value"
                defaultValue={JSON.stringify(setting.valueJson)}
              />
              <button className="rounded-xl bg-[var(--color-primary)] px-3 py-2 text-sm font-semibold text-white">
                Guardar
              </button>
            </form>
          ))}
        </Card>
      </div>
      <div className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Banners actuales</h2>
          {data.banners.map((banner) => (
            <div key={banner.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3">
              <p className="font-semibold">{banner.title}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">{banner.subtitle}</p>
            </div>
          ))}
        </Card>
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold">Mensajes de contacto</h2>
          {data.messages.map((message) => (
            <div key={message.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3">
              <p className="font-semibold">{message.name} · {message.email}</p>
              <p className="mt-2 text-sm leading-7 text-[var(--color-ink-muted)]">{message.message}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
