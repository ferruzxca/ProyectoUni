import {
  EnrollmentResult,
  EnrollmentStatus,
  ExamAttemptStatus,
} from "@prisma/client";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { recordActivity } from "@/src/server/services/activity-service";
import { issueCertificateForEnrollment } from "@/src/server/services/certificate-service";

type QuestionWithOptions = {
  id: string;
  weight: number;
  options: Array<{ id: string; isCorrect: boolean }>;
};

export function calculateExamScore(
  questions: QuestionWithOptions[],
  answers: Record<string, string | undefined>,
) {
  const totalWeight = questions.reduce((sum, question) => sum + question.weight, 0);
  let earnedWeight = 0;

  const answerResults = questions.map((question) => {
    const correctOption = question.options.find((option) => option.isCorrect);
    const selectedOptionId = answers[question.id];
    const isCorrect = Boolean(correctOption && selectedOptionId === correctOption.id);
    earnedWeight += isCorrect ? question.weight : 0;
    return {
      questionId: question.id,
      selectedOptionId,
      isCorrect,
    };
  });

  const percentage = totalWeight ? (earnedWeight / totalWeight) * 100 : 0;

  return {
    score: Math.round(percentage),
    percentage,
    answerResults,
  };
}

export function resolveAttemptLimit(input: {
  examOverride: number | null;
  defaultAttempts?: number;
}) {
  return input.examOverride ?? input.defaultAttempts ?? env.DEFAULT_EXAM_ATTEMPTS;
}

export async function submitExamAttempt(input: {
  enrollmentId: string;
  studentId: string;
  answers: Record<string, string | undefined>;
}) {
  const enrollment = await db.enrollment.findUnique({
    where: { id: input.enrollmentId },
    include: {
      course: {
        include: {
          exam: {
            include: {
              questions: {
                include: {
                  options: true,
                },
                orderBy: {
                  position: "asc",
                },
              },
              attempts: {
                where: {
                  studentId: input.studentId,
                },
                orderBy: {
                  attemptNumber: "desc",
                },
              },
            },
          },
          teacher: true,
        },
      },
      student: true,
    },
  });

  if (!enrollment || enrollment.studentId !== input.studentId) {
    throw new Error("No se encontró la inscripción para presentar el examen.");
  }

  if (enrollment.progressPercent < 100) {
    throw new Error("Completa el 100% del curso antes de presentar el examen.");
  }

  const exam = enrollment.course.exam;
  if (!exam || !exam.isPublished || exam.questions.length !== 10) {
    throw new Error("El examen todavía no está disponible.");
  }

  const maxAttempts = resolveAttemptLimit({
    examOverride: exam.maxAttemptsOverride,
  });
  const nextAttempt = (exam.attempts[0]?.attemptNumber ?? 0) + 1;

  if (nextAttempt > maxAttempts) {
    throw new Error("Ya no tienes intentos disponibles para este examen.");
  }

  const evaluation = calculateExamScore(exam.questions, input.answers);
  const passed = evaluation.score >= exam.passingScore;

  const attempt = await db.examAttempt.create({
    data: {
      examId: exam.id,
      enrollmentId: enrollment.id,
      studentId: input.studentId,
      attemptNumber: nextAttempt,
      score: evaluation.score,
      percentage: evaluation.percentage,
      status: passed ? ExamAttemptStatus.PASSED : ExamAttemptStatus.FAILED,
      submittedAt: new Date(),
      answers: {
        create: evaluation.answerResults.map((answerResult) => ({
          questionId: answerResult.questionId,
          selectedOptionId: answerResult.selectedOptionId,
          isCorrect: answerResult.isCorrect,
        })),
      },
    },
  });

  await db.enrollment.update({
    where: { id: enrollment.id },
    data: {
      status: EnrollmentStatus.COMPLETED,
      result: passed ? EnrollmentResult.PASSED : EnrollmentResult.FAILED,
      passedAt: passed ? new Date() : null,
      completedAt: enrollment.completedAt ?? new Date(),
    },
  });

  if (passed) {
    await db.notification.create({
      data: {
        userId: input.studentId,
        type: "SUCCESS",
        title: "Curso acreditado",
        body: `Acreditaste el curso ${enrollment.course.title}.`,
        linkUrl: "/alumno/certificados",
      },
    });
    await issueCertificateForEnrollment(enrollment.id);
  }

  await recordActivity({
    actorUserId: input.studentId,
    action: passed ? "EXAM_PASSED" : "EXAM_FAILED",
    entityType: "EXAM_ATTEMPT",
    entityId: attempt.id,
    description: passed
      ? `Examen aprobado en intento ${nextAttempt}`
      : `Examen reprobado en intento ${nextAttempt}`,
    metadataJson: {
      score: evaluation.score,
      courseId: enrollment.courseId,
      examId: exam.id,
    },
  });

  return {
    attempt,
    passed,
    score: evaluation.score,
    remainingAttempts: Math.max(0, maxAttempts - nextAttempt),
  };
}
