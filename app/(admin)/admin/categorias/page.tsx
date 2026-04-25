import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { createCategoryAction } from "@/src/modules/courses/actions";
import { getAdminCategories } from "@/src/server/queries/admin";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card className="space-y-4">
        <h2 className="text-2xl font-semibold">Nueva categoría</h2>
        <form action={createCategoryAction} className="grid gap-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Nombre</label>
            <Input name="name" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Descripción</label>
            <Textarea name="description" />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
          >
            Crear categoría
          </button>
        </form>
      </Card>
      <Card className="space-y-4">
        <h2 className="text-2xl font-semibold">Categorías activas</h2>
        <div className="grid gap-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3"
            >
              <p className="font-semibold">{category.name}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {category.courses.length} cursos · {category.description}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
