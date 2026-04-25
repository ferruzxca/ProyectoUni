import Link from "next/link";
import Image from "next/image";
import { Clock3, GraduationCap, Layers3 } from "lucide-react";
import type { Course, MediaAsset, Category, User } from "@prisma/client";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { assetRoutePath } from "@/src/lib/storage";
import { formatDuration } from "@/src/lib/utils";

type CourseCardProps = {
  course: Course & {
    teacher: User;
    category: Category;
    coverAsset: MediaAsset | null;
    videos: Array<{ id: string }>;
    enrollments: Array<{ id: string }>;
  };
};

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="relative h-52 overflow-hidden">
        {course.coverAsset ? (
          <Image
            src={assetRoutePath(course.coverAsset.id)}
            alt={course.title}
            width={1200}
            height={720}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="mask-grid h-full w-full bg-[var(--color-surface-strong)]" />
        )}
      </div>
      <div className="space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Badge>{course.category.name}</Badge>
          {course.featured ? <Badge className="bg-[var(--color-accent-soft)]">Destacado</Badge> : null}
        </div>
        <div>
          <h3 className="text-2xl font-semibold">{course.title}</h3>
          <p className="mt-2 text-sm leading-7 text-[var(--color-ink-muted)]">
            {course.shortDescription}
          </p>
        </div>
        <div className="grid gap-3 text-sm text-[var(--color-ink-muted)] sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <Clock3 className="size-4" />
            {formatDuration(course.durationMinutes)}
          </div>
          <div className="flex items-center gap-2">
            <Layers3 className="size-4" />
            {course.videos.length} clases
          </div>
          <div className="flex items-center gap-2">
            <GraduationCap className="size-4" />
            {course.enrollments.length} inscritos
          </div>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-[var(--color-ink-muted)]">
            Profesor: <span className="font-semibold text-[var(--color-ink)]">{course.teacher.name}</span>
          </p>
          <Link href={`/cursos/${course.slug}`}>
            <Button size="sm">Ver curso</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
