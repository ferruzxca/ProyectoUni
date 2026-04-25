import {
  AssetKind,
  AssetProvider,
  AssetVisibility,
  EnrollmentResult,
} from "@prisma/client";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { buildCertificatePdf } from "@/src/lib/pdf";
import { uploadBuffer } from "@/src/lib/storage";
import { recordActivity } from "@/src/server/services/activity-service";

export function buildCertificateFolio(enrollmentId: string) {
  return `CERT-${new Date().getFullYear()}-${enrollmentId.slice(-6).toUpperCase()}`;
}

export async function issueCertificateForEnrollment(enrollmentId: string) {
  const existing = await db.certificate.findUnique({
    where: { enrollmentId },
    include: {
      pdfAsset: true,
    },
  });

  if (existing) {
    return existing;
  }

  const enrollment = await db.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      student: true,
      course: {
        include: {
          teacher: true,
        },
      },
      examAttempts: {
        where: { status: "PASSED" },
        orderBy: { submittedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!enrollment || enrollment.result !== EnrollmentResult.PASSED) {
    throw new Error("El alumno todavía no acredita el curso.");
  }

  const passingAttempt = enrollment.examAttempts[0];
  if (!passingAttempt) {
    throw new Error("No existe un intento aprobado para generar el certificado.");
  }

  const folio = buildCertificateFolio(enrollment.id);
  const pdf = await buildCertificatePdf({
    studentName: enrollment.student.name ?? enrollment.student.firstName,
    courseName: enrollment.course.title,
    teacherName: enrollment.course.teacher.name ?? enrollment.course.teacher.firstName,
    accreditationDate: enrollment.passedAt ?? new Date(),
    folio,
    score: passingAttempt.score,
    institutionName: env.PLATFORM_NAME,
  });

  const uploaded = await uploadBuffer({
    buffer: pdf,
    fileName: `${folio}.pdf`,
    contentType: "application/pdf",
    kind: "CERTIFICATE",
    visibility: "PRIVATE",
    prefix: "generated/certificates",
  });

  const pdfAsset = await db.mediaAsset.create({
    data: {
      kind: AssetKind.CERTIFICATE,
      provider:
        env.STORAGE_DRIVER === "local" ? AssetProvider.LOCAL : AssetProvider.S3,
      bucket: uploaded.bucket,
      objectKey: uploaded.objectKey,
      fileName: `${folio}.pdf`,
      mimeType: "application/pdf",
      sizeBytes: uploaded.sizeBytes,
      visibility: AssetVisibility.PRIVATE,
      uploadedById: enrollment.course.teacherId,
    },
  });

  const certificate = await db.certificate.create({
    data: {
      folio,
      enrollmentId: enrollment.id,
      courseId: enrollment.courseId,
      studentId: enrollment.studentId,
      teacherId: enrollment.course.teacherId,
      score: passingAttempt.score,
      pdfAssetId: pdfAsset.id,
    },
    include: {
      pdfAsset: true,
    },
  });

  await recordActivity({
    actorUserId: enrollment.studentId,
    action: "CERTIFICATE_ISSUED",
    entityType: "CERTIFICATE",
    entityId: certificate.id,
    description: `Certificado emitido con folio ${folio}`,
  });

  return certificate;
}
