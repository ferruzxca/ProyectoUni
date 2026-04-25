import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { requireSession } from "@/src/modules/auth/session";
import { updateOwnProfileAction } from "@/src/modules/users/actions";
import { db } from "@/src/lib/db";

export default async function StudentProfilePage() {
  const session = await requireSession(["STUDENT"]);
  const user = await db.user.findUniqueOrThrow({
    where: { id: session.user.id },
    include: { studentProfile: true },
  });

  return (
    <Card className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold">Mi perfil</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Mantén tu información actualizada para certificados, contacto y soporte.
        </p>
      </div>
      <form action={updateOwnProfileAction} className="grid gap-4">
        <input type="hidden" name="path" value="/alumno/perfil" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Nombre</label>
            <Input name="firstName" defaultValue={user.firstName} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Apellido</label>
            <Input name="lastName" defaultValue={user.lastName} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Teléfono</label>
          <Input name="phone" defaultValue={user.phone ?? ""} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Bio</label>
          <Textarea name="bio" defaultValue={user.studentProfile?.bio ?? ""} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Empresa</label>
            <Input name="company" defaultValue={user.studentProfile?.company ?? ""} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Ocupación</label>
            <Input name="occupation" defaultValue={user.studentProfile?.occupation ?? ""} />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
        >
          Guardar cambios
        </button>
      </form>
    </Card>
  );
}
