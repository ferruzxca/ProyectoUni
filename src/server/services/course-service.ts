import {
  AssetKind,
  AssetProvider,
  AssetVisibility,
  CourseStatus,
  EnrollmentResult,
  EnrollmentStatus,
} from "@prisma/client";
import sanitizeHtml from "sanitize-html";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { uploadBuffer } from "@/src/lib/storage";
import { slugify } from "@/src/lib/utils";
import { recordActivity } from "@/src/server/services/activity-service";

async function createMediaAssetFromInput(input: {
  file?: File | null;
  externalUrl?: string | null;
  kind: AssetKind;
  visibility: AssetVisibility;
  prefix: string;
  uploadedById: string;
}) {
  if (input.file && input.file.size > 0) {
    const buffer = Buffer.from(await input.file.arrayBuffer());
    const uploaded = await uploadBuffer({
      buffer,
      fileName: input.file.name,
      contentType: input.file.type || "application/octet-stream",
      kind: input.kind,
      visibility: input.visibility,
      prefix: input.prefix,
    });

    return db.mediaAsset.create({
      data: {
        kind: input.kind,
        provider:
          env.STORAGE_DRIVER === "local" ? AssetProvider.LOCAL : AssetProvider.S3,
        bucket: uploaded.bucket,
        objectKey: uploaded.objectKey,
        fileName: input.file.name,
        mimeType: input.file.type || "application/octet-stream",
        sizeBytes: uploaded.sizeBytes,
        visibility: input.visibility,
        uploadedById: input.uploadedById,
      },
    });
  }

  if (input.externalUrl) {
    return db.mediaAsset.create({
      data: {
        kind: input.kind,
        provider: AssetProvider.S3,
        bucket: "external",
        objectKey: `${input.prefix}/${slugify(input.externalUrl.slice(-40)) || "external-asset"}`,
        fileName: input.externalUrl.split("/").pop() ?? "external-asset",
        mimeType:
          input.kind === AssetKind.VIDEO ? "video/mp4" : "application/octet-stream",
        sizeBytes: 0,
        visibility: input.visibility,
        externalUrl: input.externalUrl,
        uploadedById: input.uploadedById,
      },
    });
  }

  return null;
}

export async function validateCourseForPublication(courseId: string) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      videos: true,
      exam: {
        include: {
          questions: {
            include: {
              options: true,
            },
          },
        },
      },
    },
  });

  if (!course) {
    throw new Error("Curso no encontrado.");
  }

  const issues: string[] = [];

  if (course.videos.length !== 6) {
    issues.push("El curso debe tener exactamente 6 videos obligatorios.");
  }

  const positions = new Set(course.videos.map((video) => video.position));
  if (positions.size !== 6) {
    issues.push("Los 6 videos deben ocupar posiciones únicas del 1 al 6.");
  }

  if (!course.exam || course.exam.questions.length !== 10) {
    issues.push("El examen final debe contener 10 preguntas.");
  } else {
    for (const question of course.exam.questions) {
      const correctCount = question.options.filter((option) => option.isCorrect).length;
      if (question.options.length !== 4 || correctCount !== 1) {
        issues.push(
          `La pregunta ${question.position} debe tener 4 opciones y 1 correcta.`,
        );
      }
    }
  }

  return {
    course,
    isValid: issues.length === 0,
    issues,
  };
}

export async function createCourse(input: {
  teacherId: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  durationMinutes: number;
  categoryId: string;
}) {
  const slugBase = slugify(input.title);
  let slug = slugBase;
  let counter = 1;

  while (await db.course.findUnique({ where: { slug } })) {
    counter += 1;
    slug = `${slugBase}-${counter}`;
  }

  const course = await db.course.create({
    data: {
      slug,
      title: input.title,
      shortDescription: input.shortDescription,
      longDescription: sanitizeHtml(input.longDescription),
      durationMinutes: input.durationMinutes,
      categoryId: input.categoryId,
      teacherId: input.teacherId,
      sequentialAccessEnabled: true,
      status: CourseStatus.DRAFT,
    },
  });

  await recordActivity({
    actorUserId: input.teacherId,
    action: "COURSE_CREATED",
    entityType: "COURSE",
    entityId: course.id,
    description: `Curso creado: ${course.title}`,
  });

  return course;
}

export async function updateCourseDetails(input: {
  actorUserId: string;
  courseId: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  durationMinutes: number;
  categoryId: string;
  sequentialAccessEnabled: boolean;
  featured: boolean;
  coverFile?: File | null;
  coverUrl?: string | null;
}) {
  const coverAsset = await createMediaAssetFromInput({
    file: input.coverFile,
    externalUrl: input.coverUrl,
    kind: AssetKind.IMAGE,
    visibility: AssetVisibility.PUBLIC,
    prefix: "course-covers",
    uploadedById: input.actorUserId,
  });

  const updated = await db.course.update({
    where: { id: input.courseId },
    data: {
      title: input.title,
      slug: slugify(input.title),
      shortDescription: input.shortDescription,
      longDescription: sanitizeHtml(input.longDescription),
      durationMinutes: input.durationMinutes,
      categoryId: input.categoryId,
      sequentialAccessEnabled: input.sequentialAccessEnabled,
      featured: input.featured,
      ...(coverAsset ? { coverAssetId: coverAsset.id } : {}),
    },
  });

  await recordActivity({
    actorUserId: input.actorUserId,
    action: "COURSE_UPDATED",
    entityType: "COURSE",
    entityId: updated.id,
    description: `Datos del curso actualizados: ${updated.title}`,
  });

  return updated;
}

export async function saveCourseVideoSlot(input: {
  actorUserId: string;
  courseId: string;
  position: number;
  title: string;
  description: string;
  durationSeconds: number;
  videoFile?: File | null;
  videoUrl?: string | null;
  thumbnailFile?: File | null;
}) {
  const videoAsset = await createMediaAssetFromInput({
    file: input.videoFile,
    externalUrl: input.videoUrl,
    kind: AssetKind.VIDEO,
    visibility: AssetVisibility.PRIVATE,
    prefix: `course-videos/${input.courseId}`,
    uploadedById: input.actorUserId,
  });

  if (!videoAsset) {
    throw new Error("Debes proporcionar un archivo de video o una URL externa.");
  }

  const thumbnailAsset = await createMediaAssetFromInput({
    file: input.thumbnailFile,
    kind: AssetKind.IMAGE,
    visibility: AssetVisibility.PUBLIC,
    prefix: `course-thumbnails/${input.courseId}`,
    uploadedById: input.actorUserId,
  });

  const existing = await db.courseVideo.findFirst({
    where: {
      courseId: input.courseId,
      position: input.position,
    },
  });

  const video = existing
    ? await db.courseVideo.update({
        where: { id: existing.id },
        data: {
          title: input.title,
          description: input.description,
          assetId: videoAsset.id,
          durationSeconds: input.durationSeconds,
          ...(thumbnailAsset ? { thumbnailAssetId: thumbnailAsset.id } : {}),
        },
      })
    : await db.courseVideo.create({
        data: {
          courseId: input.courseId,
          position: input.position,
          title: input.title,
          description: input.description,
          assetId: videoAsset.id,
          durationSeconds: input.durationSeconds,
          ...(thumbnailAsset ? { thumbnailAssetId: thumbnailAsset.id } : {}),
        },
      });

  await recordActivity({
    actorUserId: input.actorUserId,
    action: "COURSE_VIDEO_SAVED",
    entityType: "COURSE_VIDEO",
    entityId: video.id,
    description: `Video ${input.position} actualizado`,
  });

  return video;
}

export async function addCourseResource(input: {
  actorUserId: string;
  courseId: string;
  title: string;
  description: string;
  resourceFile?: File | null;
  resourceUrl?: string | null;
}) {
  const asset = await createMediaAssetFromInput({
    file: input.resourceFile,
    externalUrl: input.resourceUrl,
    kind: AssetKind.DOCUMENT,
    visibility: AssetVisibility.PRIVATE,
    prefix: `course-resources/${input.courseId}`,
    uploadedById: input.actorUserId,
  });

  if (!asset) {
    throw new Error("Debes proporcionar un archivo descargable o una URL.");
  }

  const sortOrder =
    (await db.courseResource.count({ where: { courseId: input.courseId } })) + 1;

  const resource = await db.courseResource.create({
    data: {
      courseId: input.courseId,
      title: input.title,
      description: input.description,
      assetId: asset.id,
      sortOrder,
    },
  });

  await recordActivity({
    actorUserId: input.actorUserId,
    action: "COURSE_RESOURCE_ADDED",
    entityType: "COURSE_RESOURCE",
    entityId: resource.id,
    description: `Material agregado al curso`,
  });

  return resource;
}

export async function saveExamQuestion(input: {
  actorUserId: string;
  courseId: string;
  position: number;
  prompt: string;
  explanation: string;
  options: [string, string, string, string];
  correctOption: number;
}) {
  const exam =
    (await db.exam.findUnique({
      where: { courseId: input.courseId },
    })) ||
    (await db.exam.create({
      data: {
        courseId: input.courseId,
        isPublished: true,
      },
    }));

  const existingQuestion = await db.examQuestion.findFirst({
    where: {
      examId: exam.id,
      position: input.position,
    },
    include: {
      options: true,
    },
  });

  if (existingQuestion) {
    await db.examOption.deleteMany({
      where: { questionId: existingQuestion.id },
    });
  }

  const question = existingQuestion
    ? await db.examQuestion.update({
        where: { id: existingQuestion.id },
        data: {
          prompt: input.prompt,
          explanation: input.explanation,
        },
      })
    : await db.examQuestion.create({
        data: {
          examId: exam.id,
          position: input.position,
          prompt: input.prompt,
          explanation: input.explanation,
          weight: 10,
        },
      });

  await db.examOption.createMany({
    data: input.options.map((text, index) => ({
      questionId: question.id,
      position: index + 1,
      text,
      isCorrect: input.correctOption === index + 1,
    })),
  });

  await recordActivity({
    actorUserId: input.actorUserId,
    action: "EXAM_QUESTION_SAVED",
    entityType: "EXAM_QUESTION",
    entityId: question.id,
    description: `Pregunta ${input.position} actualizada`,
  });

  return question;
}

export async function publishCourse(input: {
  actorUserId: string;
  courseId: string;
}) {
  const validation = await validateCourseForPublication(input.courseId);

  if (!validation.isValid) {
    throw new Error(validation.issues.join(" "));
  }

  const status = env.REQUIRE_COURSE_APPROVAL
    ? CourseStatus.IN_REVIEW
    : CourseStatus.PUBLISHED;

  const course = await db.course.update({
    where: { id: input.courseId },
    data: {
      status,
      publishedAt: status === CourseStatus.PUBLISHED ? new Date() : null,
    },
  });

  await recordActivity({
    actorUserId: input.actorUserId,
    action: "COURSE_PUBLISH_REQUEST",
    entityType: "COURSE",
    entityId: course.id,
    description:
      status === CourseStatus.PUBLISHED
        ? "Curso publicado"
        : "Curso enviado a revisión",
  });

  return course;
}

export async function enrollStudentInCourse(input: {
  studentId: string;
  courseId: string;
}) {
  const course = await db.course.findUnique({
    where: { id: input.courseId },
  });

  if (!course || course.status !== CourseStatus.PUBLISHED) {
    throw new Error("El curso no está disponible para inscripción.");
  }

  const enrollment = await db.enrollment.upsert({
    where: {
      courseId_studentId: {
        courseId: input.courseId,
        studentId: input.studentId,
      },
    },
    create: {
      courseId: input.courseId,
      studentId: input.studentId,
      status: EnrollmentStatus.ENROLLED,
      result: EnrollmentResult.PENDING,
    },
    update: {},
  });

  await recordActivity({
    actorUserId: input.studentId,
    action: "COURSE_ENROLLED",
    entityType: "ENROLLMENT",
    entityId: enrollment.id,
    description: `Inscripción al curso ${course.title}`,
  });

  return enrollment;
}

export async function recordLessonProgress(input: {
  studentId: string;
  courseVideoId: string;
  progressPercent: number;
  lastPositionSeconds: number;
}) {
  const video = await db.courseVideo.findUnique({
    where: { id: input.courseVideoId },
    include: {
      course: {
        include: {
          enrollments: {
            where: { studentId: input.studentId },
          },
          videos: {
            orderBy: { position: "asc" },
          },
        },
      },
    },
  });

  const enrollment = video?.course.enrollments[0];
  if (!video || !enrollment) {
    throw new Error("No se encontró una inscripción activa para guardar el avance.");
  }

  if (video.course.sequentialAccessEnabled && video.position > 1) {
    const previousVideos = video.course.videos.filter(
      (candidate) => candidate.position < video.position,
    );
    const previousProgress = await db.lessonProgress.findMany({
      where: {
        enrollmentId: enrollment.id,
        courseVideoId: {
          in: previousVideos.map((candidate) => candidate.id),
        },
      },
    });
    const completedIds = new Set(
      previousProgress
        .filter((item) => item.progressPercent >= 100)
        .map((item) => item.courseVideoId),
    );

    const allUnlocked = previousVideos.every((candidate) =>
      completedIds.has(candidate.id),
    );
    if (!allUnlocked) {
      throw new Error("Debes completar las lecciones anteriores primero.");
    }
  }

  const boundedProgress = Math.max(0, Math.min(100, input.progressPercent));

  await db.lessonProgress.upsert({
    where: {
      enrollmentId_courseVideoId: {
        enrollmentId: enrollment.id,
        courseVideoId: input.courseVideoId,
      },
    },
    create: {
      enrollmentId: enrollment.id,
      courseVideoId: input.courseVideoId,
      progressPercent: boundedProgress,
      lastPositionSeconds: input.lastPositionSeconds,
      startedAt: new Date(),
      completedAt: boundedProgress >= 100 ? new Date() : null,
    },
    update: {
      progressPercent: boundedProgress,
      lastPositionSeconds: input.lastPositionSeconds,
      startedAt: new Date(),
      completedAt: boundedProgress >= 100 ? new Date() : null,
    },
  });

  const lessonProgress = await db.lessonProgress.findMany({
    where: { enrollmentId: enrollment.id },
  });
  const totalVideos = video.course.videos.length || 1;
  const normalizedProgress =
    lessonProgress.reduce((sum, item) => sum + item.progressPercent, 0) / totalVideos;

  await db.enrollment.update({
    where: { id: enrollment.id },
    data: {
      progressPercent: normalizedProgress,
      status:
        normalizedProgress >= 100
          ? EnrollmentStatus.COMPLETED
          : normalizedProgress > 0
            ? EnrollmentStatus.IN_PROGRESS
            : EnrollmentStatus.ENROLLED,
      completedAt: normalizedProgress >= 100 ? new Date() : null,
      lastViewedAt: new Date(),
    },
  });

  return {
    enrollmentId: enrollment.id,
    progressPercent: normalizedProgress,
  };
}
