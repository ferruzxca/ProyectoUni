import { NextResponse } from "next/server";
import { rowsToCsv } from "@/src/lib/csv";
import { getCurrentSession } from "@/src/modules/auth/session";
import { getAdminCourses } from "@/src/server/queries/admin";

export async function GET() {
  const session = await getCurrentSession();
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courses = await getAdminCourses();
  const csv = rowsToCsv(
    courses.map((course) => ({
      titulo: course.title,
      profesor: course.teacher.name ?? "",
      categoria: course.category.name,
      estado: course.status,
      inscritos: course.enrollments.length,
      videos: course.videos.length,
      preguntas: course.exam?.questions.length ?? 0,
    })),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cursos.csv"',
    },
  });
}
