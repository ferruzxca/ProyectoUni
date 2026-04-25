import { DataTable } from "@/src/components/ui/data-table";
import { Select } from "@/src/components/ui/select";
import { updateUserByAdminAction } from "@/src/modules/users/actions";
import { getAdminUsers } from "@/src/server/queries/admin";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const users = await getAdminUsers({
    role: typeof params.role === "string" ? params.role : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    query: typeof params.q === "string" ? params.q : undefined,
  });

  return (
    <div className="space-y-6">
      <div className="panel-surface rounded-[30px] p-6">
        <h2 className="text-3xl font-semibold">Gestión de usuarios</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Cambia roles, estados y revisa actividad vinculada a cursos o matrículas.
        </p>
      </div>
      <DataTable
        headers={["Usuario", "Rol actual", "Estado", "Actividad", "Acción"]}
        rows={users.map((user) => [
          <div key={`${user.id}-info`}>
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-[var(--color-ink-muted)]">{user.email}</p>
          </div>,
          user.role.slug,
          user.status,
          `${user.enrollments.length} matrículas · ${user.teachingCourses.length} cursos`,
          <form key={`${user.id}-form`} action={updateUserByAdminAction} className="grid gap-2 md:grid-cols-2">
            <input type="hidden" name="userId" value={user.id} />
            <Select name="roleSlug" defaultValue={user.role.slug}>
              <option value="STUDENT">STUDENT</option>
              <option value="TEACHER">TEACHER</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </Select>
            <Select name="status" defaultValue={user.status}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </Select>
            <button className="rounded-xl bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white md:col-span-2">
              Actualizar
            </button>
          </form>,
        ])}
      />
    </div>
  );
}
