import { Search } from "lucide-react";
import { CourseCard } from "@/src/components/courses/course-card";
import { SectionHeading } from "@/src/components/layout/section-heading";
import { Input } from "@/src/components/ui/input";
import { Select } from "@/src/components/ui/select";
import { getCourseCatalog, getPublicCategories } from "@/src/server/queries/public";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const query = typeof params.q === "string" ? params.q : "";
  const category = typeof params.categoria === "string" ? params.categoria : "";

  const [courses, categories] = await Promise.all([
    getCourseCatalog({ query, category }),
    getPublicCategories(),
  ]);

  return (
    <div className="container-shell space-y-10 py-10">
      <SectionHeading
        eyebrow="Catálogo"
        title="Explora el catálogo de cursos"
        description="Busca por nombre, filtra por categoría y revisa el detalle académico antes de inscribirte."
      />

      <form className="panel-surface grid gap-4 rounded-[30px] p-6 md:grid-cols-[1fr_280px_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <Input name="q" defaultValue={query} placeholder="Buscar por título o descripción..." className="pl-10" />
        </div>
        <Select name="categoria" defaultValue={category}>
          <option value="">Todas las categorías</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </Select>
        <button className="rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white">
          Filtrar
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
