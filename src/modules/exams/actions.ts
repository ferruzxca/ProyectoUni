"use server";

import { redirect } from "next/navigation";
import { requireSession } from "@/src/modules/auth/session";
import { submitExamAttempt } from "@/src/server/services/exam-service";

export async function submitCourseExamAction(formData: FormData) {
  const session = await requireSession(["STUDENT"]);
  const enrollmentId = String(formData.get("enrollmentId"));
  const courseSlug = String(formData.get("courseSlug"));
  const answers = Object.fromEntries(
    Array.from(formData.entries())
      .filter(([key]) => key.startsWith("question-"))
      .map(([key, value]) => [key.replace("question-", ""), String(value)]),
  );

  const result = await submitExamAttempt({
    enrollmentId,
    studentId: session.user.id,
    answers,
  });

  redirect(
    `/alumno/cursos/${courseSlug}/examen?result=${result.passed ? "passed" : "failed"}&score=${result.score}&remaining=${result.remainingAttempts}`,
  );
}
