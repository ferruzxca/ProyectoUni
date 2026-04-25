import { CourseStatus, Prisma } from "@prisma/client";
import { db } from "@/src/lib/db";

export const publicFaqs = [
  {
    question: "¿Cómo obtengo mi certificado?",
    answer:
      "Debes completar el 100% del curso, presentar el examen final y obtener al menos 80/100. El certificado se genera automáticamente en PDF.",
  },
  {
    question: "¿Puedo ver los cursos desde el celular?",
    answer:
      "Sí. La plataforma es responsiva y además puedes descargar la APK institucional desde la sección pública.",
  },
  {
    question: "¿Los profesores pueden revisar el progreso?",
    answer:
      "Sí. Cada profesor cuenta con métricas de avance, alumnos inscritos, aprobación y desempeño general de sus cursos.",
  },
];

const publicCourseInclude = {
  teacher: true,
  category: true,
  coverAsset: true,
  videos: {
    orderBy: {
      position: "asc",
    },
  },
  resources: true,
  exam: {
    include: {
      questions: true,
    },
  },
  enrollments: true,
} satisfies Prisma.CourseInclude;

export async function getHomePageData() {
  const [banners, featuredCourses, teachers, apkVersion, totalCourses, totalStudents] =
    await Promise.all([
      db.homeBanner.findMany({
        where: { isActive: true },
        include: { imageAsset: true },
        orderBy: { sortOrder: "asc" },
      }),
      db.course.findMany({
        where: { status: CourseStatus.PUBLISHED, featured: true },
        take: 3,
        include: publicCourseInclude,
      }),
      db.user.findMany({
        where: {
          role: { slug: "TEACHER" },
          status: "ACTIVE",
        },
        include: {
          teacherProfile: true,
        },
        take: 4,
      }),
      db.apkVersion.findFirst({
        where: { isActive: true },
        include: { asset: true },
        orderBy: { releaseDate: "desc" },
      }),
      db.course.count({
        where: { status: CourseStatus.PUBLISHED },
      }),
      db.user.count({
        where: { role: { slug: "STUDENT" }, status: "ACTIVE" },
      }),
    ]);

  return {
    banners,
    featuredCourses,
    teachers,
    apkVersion,
    totalCourses,
    totalStudents,
    faqs: publicFaqs,
  };
}

export async function getCourseCatalog(filters?: {
  query?: string;
  category?: string;
}) {
  return db.course.findMany({
    where: {
      status: CourseStatus.PUBLISHED,
      ...(filters?.query
        ? {
            OR: [
              { title: { contains: filters.query } },
              {
                shortDescription: {
                  contains: filters.query,
                },
              },
            ],
          }
        : {}),
      ...(filters?.category
        ? {
            category: {
              slug: filters.category,
            },
          }
        : {}),
    },
    include: publicCourseInclude,
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
  });
}

export async function getPublicCourseBySlug(slug: string) {
  return db.course.findUnique({
    where: { slug },
    include: publicCourseInclude,
  });
}

export async function getPublicCategories() {
  return db.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}
