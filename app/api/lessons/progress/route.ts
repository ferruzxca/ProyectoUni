import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/src/modules/auth/session";
import { recordLessonProgress } from "@/src/server/services/course-service";

const bodySchema = z.object({
  courseVideoId: z.string().min(1),
  progressPercent: z.number().min(0).max(100),
  lastPositionSeconds: z.number().int().min(0),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const result = await recordLessonProgress({
    studentId: session.user.id,
    ...parsed.data,
  });

  return NextResponse.json(result);
}
