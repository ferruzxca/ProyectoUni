import { addMonths, format, startOfMonth, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { db } from "@/src/lib/db";

function buildMonthlySeries(dates: Date[]) {
  const start = startOfMonth(subMonths(new Date(), 5));
  const months = Array.from({ length: 6 }, (_, index) => addMonths(start, index));

  return months.map((month) => {
    const label = format(month, "LLL", { locale: es });
    const count = dates.filter(
      (date) =>
        date.getMonth() === month.getMonth() &&
        date.getFullYear() === month.getFullYear(),
    ).length;
    return {
      label: label.charAt(0).toUpperCase() + label.slice(1),
      value: count,
    };
  });
}

export async function getStudentDashboard(userId: string) {
  const [enrollments, certificates, notifications] = await Promise.all([
    db.enrollment.findMany({
      where: { studentId: userId },
      include: {
        course: {
          include: {
            category: true,
            coverAsset: true,
            teacher: true,
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    }),
    db.certificate.findMany({
      where: { studentId: userId },
      include: {
        course: true,
      },
      orderBy: { issuedAt: "desc" },
    }),
    db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const completed = enrollments.filter((item) => item.result === "PASSED").length;
  const pending = enrollments.filter((item) => item.result === "PENDING").length;

  return {
    stats: {
      enrolled: enrollments.length,
      completed,
      pending,
      certificates: certificates.length,
    },
    recentCourses: enrollments.slice(0, 4),
    enrollments,
    certificates,
    notifications,
  };
}

export async function getTeacherDashboard(userId: string) {
  const courses = await db.course.findMany({
    where: { teacherId: userId },
    include: {
      enrollments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const attempts = await db.examAttempt.findMany({
    where: {
      exam: {
        course: {
          teacherId: userId,
        },
      },
    },
    include: {
      exam: {
        include: {
          course: true,
        },
      },
    },
    orderBy: { submittedAt: "desc" },
    take: 10,
  });

  const totalStudents = courses.reduce(
    (sum, course) => sum + course.enrollments.length,
    0,
  );
  const passedAttempts = attempts.filter((attempt) => attempt.status === "PASSED").length;
  const approvalsAverage = attempts.length
    ? Math.round((passedAttempts / attempts.length) * 100)
    : 0;

  return {
    stats: {
      totalCourses: courses.length,
      totalStudents,
      approvalsAverage,
      publishedCourses: courses.filter((course) => course.status === "PUBLISHED").length,
    },
    topCourses: [...courses]
      .sort((a, b) => b.enrollments.length - a.enrollments.length)
      .slice(0, 4),
    courses,
    activity: attempts,
  };
}

export async function getAdminDashboard() {
  const [users, courses, certificates, attempts, logs] = await Promise.all([
    db.user.findMany({
      include: { role: true },
    }),
    db.course.findMany({
      include: {
        teacher: true,
        enrollments: true,
      },
    }),
    db.certificate.findMany(),
    db.examAttempt.findMany(),
    db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      include: {
        actorUser: true,
      },
    }),
  ]);

  const studentCount = users.filter((user) => user.role.slug === "STUDENT").length;
  const teacherCount = users.filter((user) => user.role.slug === "TEACHER").length;
  const publishedCourses = courses.filter((course) => course.status === "PUBLISHED").length;
  const draftCourses = courses.filter((course) => course.status === "DRAFT").length;
  const passedAttempts = attempts.filter((attempt) => attempt.status === "PASSED").length;
  const failedAttempts = attempts.filter((attempt) => attempt.status === "FAILED").length;

  return {
    stats: {
      totalUsers: users.length,
      totalStudents: studentCount,
      totalTeachers: teacherCount,
      totalCourses: courses.length,
      publishedCourses,
      draftCourses,
      certificates: certificates.length,
      passedAttempts,
      failedAttempts,
    },
    growth: {
      users: buildMonthlySeries(users.map((user) => user.createdAt)),
      courses: buildMonthlySeries(courses.map((course) => course.createdAt)),
    },
    rankingCourses: [...courses]
      .sort((a, b) => b.enrollments.length - a.enrollments.length)
      .slice(0, 5),
    rankingTeachers: Object.values(
      courses.reduce<Record<string, { name: string; totalCourses: number; totalStudents: number }>>(
        (accumulator, course) => {
          const entry = accumulator[course.teacherId] ?? {
            name: course.teacher.name ?? course.teacher.firstName,
            totalCourses: 0,
            totalStudents: 0,
          };

          entry.totalCourses += 1;
          entry.totalStudents += course.enrollments.length;
          accumulator[course.teacherId] = entry;
          return accumulator;
        },
        {},
      ),
    ).sort((a, b) => b.totalStudents - a.totalStudents),
    logs,
  };
}
