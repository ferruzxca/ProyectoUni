import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Select } from "@/src/components/ui/select";
import { createCourseAction } from "@/src/modules/courses/actions";
import { db } from "@/src/lib/db";

export default async function TeacherNewCoursePage() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <Card className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold">Crear nuevo curso</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Define primero la información base. Después podrás cargar videos, materiales y examen.
        </p>
      </div>
      <form action={createCourseAction} className="grid gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold">Título</label>
          <Input name="title" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Descripción breve</label>
          <Textarea name="shortDescription" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Descripción larga</label>
          <Textarea name="longDescription" required />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Duración estimada (minutos)</label>
            <Input name="durationMinutes" type="number" min={30} defaultValue={180} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Categoría</label>
            <Select name="categoryId" required>
              <option value="">Selecciona una categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white"
        >
          Crear curso
        </button>
      </form>
    </Card>
  );
}
