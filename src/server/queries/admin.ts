import { db } from "@/src/lib/db";

export async function getAdminUsers(filters?: {
  role?: string;
  status?: string;
  query?: string;
}) {
  return db.user.findMany({
    where: {
      ...(filters?.role
        ? {
            role: {
              slug: filters.role as never,
            },
          }
        : {}),
      ...(filters?.status
        ? {
            status: filters.status as never,
          }
        : {}),
      ...(filters?.query
        ? {
            OR: [
              { email: { contains: filters.query } },
              { firstName: { contains: filters.query } },
              { lastName: { contains: filters.query } },
            ],
          }
        : {}),
    },
    include: {
      role: true,
      enrollments: true,
      teachingCourses: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminCourses() {
  return db.course.findMany({
    include: {
      teacher: true,
      category: true,
      enrollments: true,
      exam: {
        include: {
          questions: true,
        },
      },
      videos: true,
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getAdminCategories() {
  return db.category.findMany({
    include: {
      courses: true,
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getAdminCertificates() {
  return db.certificate.findMany({
    include: {
      student: true,
      teacher: true,
      course: true,
    },
    orderBy: { issuedAt: "desc" },
  });
}

export async function getAdminLogs() {
  return db.activityLog.findMany({
    include: {
      actorUser: true,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getAdminSiteData() {
  const [banners, settings, messages] = await Promise.all([
    db.homeBanner.findMany({
      include: { imageAsset: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.platformSetting.findMany({
      orderBy: { key: "asc" },
    }),
    db.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { banners, settings, messages };
}

export async function getAdminApkData() {
  return db.apkVersion.findMany({
    include: { asset: true, updatedBy: true },
    orderBy: { releaseDate: "desc" },
  });
}
