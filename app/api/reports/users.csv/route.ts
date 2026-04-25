import { NextResponse } from "next/server";
import { rowsToCsv } from "@/src/lib/csv";
import { getCurrentSession } from "@/src/modules/auth/session";
import { getAdminUsers } from "@/src/server/queries/admin";

export async function GET() {
  const session = await getCurrentSession();
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await getAdminUsers();
  const csv = rowsToCsv(
    users.map((user) => ({
      nombre: user.name ?? "",
      email: user.email,
      rol: user.role.slug,
      estado: user.status,
      matriculas: user.enrollments.length,
      cursos_docente: user.teachingCourses.length,
    })),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="usuarios.csv"',
    },
  });
}
