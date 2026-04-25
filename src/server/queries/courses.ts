import { db } from "@/src/lib/db";

export async function getTeacherCourses(userId: string) {
  return db.course.findMany({
    where: { teacherId: userId },
    include: {
      category: true,
      coverAsset: true,
      enrollments: true,
      videos: true,
      exam: {
        include: {
          questions: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getTeacherCourseEditor(courseId: string, userId: string) {
  return db.course.findFirst({
    where: {
      id: courseId,
      teacherId: userId,
    },
    include: {
      category: true,
      coverAsset: true,
      videos: {
        include: {
          asset: true,
        },
        orderBy: { position: "asc" },
      },
      resources: {
        include: {
          asset: true,
        },
        orderBy: { sortOrder: "asc" },
      },
      exam: {
        include: {
          questions: {
            include: {
              options: true,
            },
            orderBy: { position: "asc" },
          },
        },
      },
      enrollments: {
        include: {
          student: true,
          examAttempts: {
            orderBy: { submittedAt: "desc" },
            take: 1,
          },
        },
        orderBy: { enrolledAt: "desc" },
      },
    },
  });
}

export async function getStudentCourseRuntime(studentId: string, slug: string) {
  return db.enrollment.findFirst({
    where: {
      studentId,
      course: { slug },
    },
    include: {
      course: {
        include: {
          teacher: true,
          category: true,
          videos: {
            include: {
              asset: true,
            },
            orderBy: { position: "asc" },
          },
          resources: {
            include: {
              asset: true,
            },
            orderBy: { sortOrder: "asc" },
          },
          exam: {
            include: {
              questions: {
                include: {
                  options: {
                    orderBy: { position: "asc" },
                  },
                },
                orderBy: { position: "asc" },
              },
              attempts: {
                where: { studentId },
                orderBy: { attemptNumber: "desc" },
              },
            },
          },
        },
      },
      lessonProgress: true,
      certificate: true,
      examAttempts: {
        orderBy: { attemptNumber: "desc" },
      },
    },
  });
}

export async function getStudentCertificates(studentId: string) {
  return db.certificate.findMany({
    where: { studentId },
    include: {
      course: true,
      teacher: true,
    },
    orderBy: { issuedAt: "desc" },
  });
}
