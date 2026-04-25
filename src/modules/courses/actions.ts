"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CourseStatus } from "@prisma/client";
import { requireSession } from "@/src/modules/auth/session";
import {
  addCourseResource,
  createCourse,
  enrollStudentInCourse,
  publishCourse,
  saveCourseVideoSlot,
  saveExamQuestion,
  updateCourseDetails,
} from "@/src/server/services/course-service";
import { db } from "@/src/lib/db";

const createCourseSchema = z.object({
  title: z.string().min(4),
  shortDescription: z.string().min(12),
  longDescription: z.string().min(20),
  durationMinutes: z.coerce.number().int().min(30),
  categoryId: z.string().min(1),
});

const updateCourseSchema = createCourseSchema.extend({
  courseId: z.string().min(1),
  sequentialAccessEnabled: z.union([z.literal("on"), z.literal("off"), z.literal("")]).optional(),
  featured: z.union([z.literal("on"), z.literal("off"), z.literal("")]).optional(),
  coverUrl: z.string().optional(),
});

const videoSchema = z.object({
  courseId: z.string().min(1),
  position: z.coerce.number().int().min(1).max(6),
  title: z.string().min(2),
  description: z.string().optional().default(""),
  durationSeconds: z.coerce.number().int().min(60),
  videoUrl: z.string().optional(),
});

const resourceSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(2),
  description: z.string().optional().default(""),
  resourceUrl: z.string().optional(),
});

const examQuestionSchema = z.object({
  courseId: z.string().min(1),
  position: z.coerce.number().int().min(1).max(10),
  prompt: z.string().min(10),
  explanation: z.string().optional().default(""),
  option1: z.string().min(1),
  option2: z.string().min(1),
  option3: z.string().min(1),
  option4: z.string().min(1),
  correctOption: z.coerce.number().int().min(1).max(4),
});

const enrollSchema = z.object({
  courseId: z.string().min(1),
  courseSlug: z.string().min(1),
});

const adminCourseStatusSchema = z.object({
  courseId: z.string().min(1),
  status: z.nativeEnum(CourseStatus),
});

const categorySchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

export async function createCourseAction(formData: FormData) {
  const session = await requireSession(["TEACHER"]);
  const parsed = createCourseSchema.parse({
    title: formData.get("title"),
    shortDescription: formData.get("shortDescription"),
    longDescription: formData.get("longDescription"),
    durationMinutes: formData.get("durationMinutes"),
    categoryId: formData.get("categoryId"),
  });

  const course = await createCourse({
    teacherId: session.user.id,
    ...parsed,
  });

  redirect(`/profesor/cursos/${course.id}`);
}

export async function updateCourseDetailsAction(formData: FormData) {
  const session = await requireSession(["TEACHER"]);
  const parsed = updateCourseSchema.parse({
    courseId: formData.get("courseId"),
    title: formData.get("title"),
    shortDescription: formData.get("shortDescription"),
    longDescription: formData.get("longDescription"),
    durationMinutes: formData.get("durationMinutes"),
    categoryId: formData.get("categoryId"),
    sequentialAccessEnabled: formData.get("sequentialAccessEnabled"),
    featured: formData.get("featured"),
    coverUrl: formData.get("coverUrl"),
  });

  await updateCourseDetails({
    actorUserId: session.user.id,
    courseId: parsed.courseId,
    title: parsed.title,
    shortDescription: parsed.shortDescription,
    longDescription: parsed.longDescription,
    durationMinutes: parsed.durationMinutes,
    categoryId: parsed.categoryId,
    sequentialAccessEnabled: parsed.sequentialAccessEnabled === "on",
    featured: parsed.featured === "on",
    coverUrl: parsed.coverUrl,
    coverFile: (formData.get("coverFile") as File | null) ?? null,
  });

  revalidatePath(`/profesor/cursos/${parsed.courseId}`);
  revalidatePath("/profesor");
}

export async function saveCourseVideoAction(formData: FormData) {
  const session = await requireSession(["TEACHER"]);
  const parsed = videoSchema.parse({
    courseId: formData.get("courseId"),
    position: formData.get("position"),
    title: formData.get("title"),
    description: formData.get("description"),
    durationSeconds: formData.get("durationSeconds"),
    videoUrl: formData.get("videoUrl"),
  });

  await saveCourseVideoSlot({
    actorUserId: session.user.id,
    ...parsed,
    videoFile: (formData.get("videoFile") as File | null) ?? null,
    thumbnailFile: (formData.get("thumbnailFile") as File | null) ?? null,
  });

  revalidatePath(`/profesor/cursos/${parsed.courseId}`);
}

export async function addCourseResourceAction(formData: FormData) {
  const session = await requireSession(["TEACHER"]);
  const parsed = resourceSchema.parse({
    courseId: formData.get("courseId"),
    title: formData.get("title"),
    description: formData.get("description"),
    resourceUrl: formData.get("resourceUrl"),
  });

  await addCourseResource({
    actorUserId: session.user.id,
    ...parsed,
    resourceFile: (formData.get("resourceFile") as File | null) ?? null,
  });

  revalidatePath(`/profesor/cursos/${parsed.courseId}`);
}

export async function saveExamQuestionAction(formData: FormData) {
  const session = await requireSession(["TEACHER"]);
  const parsed = examQuestionSchema.parse({
    courseId: formData.get("courseId"),
    position: formData.get("position"),
    prompt: formData.get("prompt"),
    explanation: formData.get("explanation"),
    option1: formData.get("option1"),
    option2: formData.get("option2"),
    option3: formData.get("option3"),
    option4: formData.get("option4"),
    correctOption: formData.get("correctOption"),
  });

  await saveExamQuestion({
    actorUserId: session.user.id,
    courseId: parsed.courseId,
    position: parsed.position,
    prompt: parsed.prompt,
    explanation: parsed.explanation,
    options: [parsed.option1, parsed.option2, parsed.option3, parsed.option4],
    correctOption: parsed.correctOption,
  });

  revalidatePath(`/profesor/cursos/${parsed.courseId}`);
}

export async function publishCourseAction(formData: FormData) {
  const session = await requireSession(["TEACHER"]);
  const courseId = z.string().parse(formData.get("courseId"));

  await publishCourse({
    actorUserId: session.user.id,
    courseId,
  });

  revalidatePath(`/profesor/cursos/${courseId}`);
  revalidatePath("/profesor");
}

export async function enrollInCourseAction(formData: FormData) {
  const session = await requireSession(["STUDENT"]);
  const parsed = enrollSchema.parse({
    courseId: formData.get("courseId"),
    courseSlug: formData.get("courseSlug"),
  });

  await enrollStudentInCourse({
    studentId: session.user.id,
    courseId: parsed.courseId,
  });

  redirect(`/alumno/cursos/${parsed.courseSlug}`);
}

export async function updateCourseStatusByAdminAction(formData: FormData) {
  await requireSession(["SUPER_ADMIN"]);
  const parsed = adminCourseStatusSchema.parse({
    courseId: formData.get("courseId"),
    status: formData.get("status"),
  });

  await db.course.update({
    where: { id: parsed.courseId },
    data: {
      status: parsed.status,
      publishedAt: parsed.status === CourseStatus.PUBLISHED ? new Date() : null,
    },
  });

  revalidatePath("/admin/cursos");
  revalidatePath("/admin");
}

export async function createCategoryAction(formData: FormData) {
  await requireSession(["SUPER_ADMIN"]);
  const parsed = categorySchema.parse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  const currentCount = await db.category.count();

  await db.category.create({
    data: {
      name: parsed.name,
      slug: parsed.name
        .toLowerCase()
        .replaceAll(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/(^-|-$)+/g, ""),
      description: parsed.description,
      sortOrder: currentCount + 1,
    },
  });

  revalidatePath("/admin/categorias");
}
