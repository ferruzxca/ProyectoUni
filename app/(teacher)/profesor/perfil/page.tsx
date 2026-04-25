import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { requireSession } from "@/src/modules/auth/session";
import { updateOwnProfileAction } from "@/src/modules/users/actions";
import { db } from "@/src/lib/db";

export default async function TeacherProfilePage() {
  const session = await requireSession(["TEACHER"]);
  const user = await db.user.findUniqueOrThrow({
    where: { id: session.user.id },
    include: { teacherProfile: true },
  });

  return (
    <Card className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold">Perfil del profesor</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Esta información aparece en el catálogo y ayuda a dar contexto a tus cursos.
        </p>
      </div>
      <form action={updateOwnProfileAction} className="grid gap-4">
        <input type="hidden" name="path" value="/profesor/perfil" />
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
          <label className="text-sm font-semibold">Headline</label>
          <Input name="headline" defaultValue={user.teacherProfile?.headline ?? ""} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Especialidad</label>
          <Input name="expertise" defaultValue={user.teacherProfile?.expertise ?? ""} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Bio</label>
          <Textarea name="bio" defaultValue={user.teacherProfile?.bio ?? ""} />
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
