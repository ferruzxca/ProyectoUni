import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  AssetKind,
  AssetProvider,
  AssetVisibility,
  ContactMessageStatus,
  CourseStatus,
  EnrollmentResult,
  EnrollmentStatus,
  ExamAttemptStatus,
  NotificationType,
  PrismaClient,
  RoleSlug,
  UserStatus,
} from "@prisma/client";
import { env } from "../src/lib/env";
import { hashPassword } from "../src/lib/hash";
import { buildCertificatePdf } from "../src/lib/pdf";
import { slugify } from "../src/lib/utils";

const prisma = new PrismaClient();

const demoPassword = "DemoPass123!";

async function ensureLocalStorage() {
  await mkdir(path.resolve(process.cwd(), env.STORAGE_LOCAL_ROOT, "public/demo"), {
    recursive: true,
  });
  await mkdir(
    path.resolve(process.cwd(), env.STORAGE_LOCAL_ROOT, "private/generated"),
    { recursive: true },
  );
}

async function createDemoSvg(fileName: string, title: string, accent: string) {
  const objectKey = `public/demo/${fileName}`;
  const absolutePath = path.resolve(process.cwd(), env.STORAGE_LOCAL_ROOT, objectKey);
  const content = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
      <rect width="1200" height="720" rx="32" fill="#172033" />
      <circle cx="170" cy="160" r="110" fill="${accent}" opacity="0.55" />
      <circle cx="950" cy="530" r="160" fill="#035a4b" opacity="0.35" />
      <text x="80" y="350" fill="#ffffff" font-size="64" font-family="Arial" font-weight="700">${title}</text>
      <text x="80" y="420" fill="#d0d8e5" font-size="28" font-family="Arial">Campus Elevate LMS</text>
    </svg>
  `;
  await writeFile(absolutePath, content.trim());
  return objectKey;
}

async function createDemoPdf(fileName: string, title: string, lines: string[]) {
  const objectKey = `public/demo/${fileName}`;
  const absolutePath = path.resolve(process.cwd(), env.STORAGE_LOCAL_ROOT, objectKey);
  const pdf = await buildCertificatePdf({
    studentName: title,
    courseName: lines[0] ?? "Documento",
    teacherName: lines[1] ?? "Campus Elevate",
    accreditationDate: new Date(),
    folio: "DEMO-RESOURCE",
    score: 100,
    institutionName: env.PLATFORM_NAME,
  });
  await writeFile(absolutePath, pdf);
  return objectKey;
}

async function createDemoApk() {
  const objectKey = "public/demo/campus-elevate-v1.apk";
  const absolutePath = path.resolve(process.cwd(), env.STORAGE_LOCAL_ROOT, objectKey);
  await writeFile(
    absolutePath,
    Buffer.from("Placeholder APK file. Replace with your production Android build."),
  );
  return objectKey;
}

async function main() {
  await ensureLocalStorage();
  await prisma.$transaction([
    prisma.examAttemptAnswer.deleteMany(),
    prisma.examAttempt.deleteMany(),
    prisma.lessonProgress.deleteMany(),
    prisma.enrollment.deleteMany(),
    prisma.examOption.deleteMany(),
    prisma.examQuestion.deleteMany(),
    prisma.exam.deleteMany(),
    prisma.courseResource.deleteMany(),
    prisma.courseVideo.deleteMany(),
    prisma.certificate.deleteMany(),
    prisma.course.deleteMany(),
    prisma.category.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.download.deleteMany(),
    prisma.activityLog.deleteMany(),
    prisma.contactMessage.deleteMany(),
    prisma.apkVersion.deleteMany(),
    prisma.homeBanner.deleteMany(),
    prisma.platformSetting.deleteMany(),
    prisma.studentProfile.deleteMany(),
    prisma.teacherProfile.deleteMany(),
    prisma.adminProfile.deleteMany(),
    prisma.account.deleteMany(),
    prisma.session.deleteMany(),
    prisma.user.deleteMany(),
    prisma.role.deleteMany(),
    prisma.mediaAsset.deleteMany(),
  ]);

  const roleMap = new Map<
    RoleSlug,
    { id: string; slug: RoleSlug; name: string; description: string | null }
  >();

  for (const role of [
    {
      slug: RoleSlug.STUDENT,
      name: "Estudiante",
      description: "Alumno inscrito en cursos",
    },
    {
      slug: RoleSlug.TEACHER,
      name: "Profesor",
      description: "Creador y gestor de cursos",
    },
    {
      slug: RoleSlug.SUPER_ADMIN,
      name: "Super Administrador",
      description: "Control total de la plataforma",
    },
  ]) {
    const created = await prisma.role.create({ data: role });
    roleMap.set(created.slug, created);
  }

  const adminPassword = await hashPassword(env.DEFAULT_ADMIN_PASSWORD);
  const teacherPassword = await hashPassword(demoPassword);
  const studentPassword = await hashPassword(demoPassword);

  const admin = await prisma.user.create({
    data: {
      email: env.DEFAULT_ADMIN_EMAIL,
      name: "Super Administrador",
      firstName: "Super",
      lastName: "Administrador",
      phone: "+52 555 100 0000",
      passwordHash: adminPassword,
      status: UserStatus.ACTIVE,
      roleId: roleMap.get(RoleSlug.SUPER_ADMIN)!.id,
      adminProfile: {
        create: {
          position: "Dirección de plataforma",
          notes: "Usuario bootstrap del sistema",
        },
      },
    },
  });

  const teachers = await Promise.all(
    [
      {
        firstName: "Andrea",
        lastName: "Navarro",
        email: "andrea.navarro@campuselevate.local",
        headline: "Especialista en liderazgo digital",
        expertise: "Liderazgo, transformación digital y gestión ágil",
      },
      {
        firstName: "Carlos",
        lastName: "Mejía",
        email: "carlos.mejia@campuselevate.local",
        headline: "Arquitecto cloud certificado",
        expertise: "DevOps, Kubernetes y seguridad en nube",
      },
    ].map((teacher) =>
      prisma.user.create({
        data: {
          email: teacher.email,
          name: `${teacher.firstName} ${teacher.lastName}`,
          firstName: teacher.firstName,
          lastName: teacher.lastName,
          passwordHash: teacherPassword,
          roleId: roleMap.get(RoleSlug.TEACHER)!.id,
          status: UserStatus.ACTIVE,
          teacherProfile: {
            create: {
              bio: `${teacher.firstName} acompaña a profesionales y equipos en procesos de alto impacto.`,
              headline: teacher.headline,
              expertise: teacher.expertise,
            },
          },
        },
      }),
    ),
  );

  const students = await Promise.all(
    [
      ["Lucía", "Martínez"],
      ["Diego", "Salinas"],
      ["Paola", "Reyes"],
      ["Jorge", "Valdés"],
    ].map(([firstName, lastName], index) =>
      prisma.user.create({
        data: {
          email: `${slugify(firstName)}.${slugify(lastName)}@campuselevate.local`,
          name: `${firstName} ${lastName}`,
          firstName,
          lastName,
          passwordHash: studentPassword,
          roleId: roleMap.get(RoleSlug.STUDENT)!.id,
          status: UserStatus.ACTIVE,
          studentProfile: {
            create: {
              bio: "Profesional en proceso de actualización continua.",
              company: index % 2 === 0 ? "Innovatech" : "NubeCorp",
              occupation: index % 2 === 0 ? "Analista" : "Coordinador",
            },
          },
        },
      }),
    ),
  );

  const categoryRecords = await Promise.all(
    [
      {
        name: "Liderazgo",
        description: "Cursos de dirección, gestión de equipos y soft skills.",
      },
      {
        name: "Tecnología",
        description: "Formación técnica en nube, desarrollo y automatización.",
      },
      {
        name: "Productividad",
        description: "Procesos, eficiencia operativa y colaboración.",
      },
    ].map((category, index) =>
      prisma.category.create({
        data: {
          name: category.name,
          slug: slugify(category.name),
          description: category.description,
          sortOrder: index,
        },
      }),
    ),
  );

  const leadershipCover = await createDemoSvg(
    "liderazgo-digital.svg",
    "Liderazgo digital",
    "#f08f36",
  );
  const cloudCover = await createDemoSvg(
    "arquitectura-cloud.svg",
    "Arquitectura cloud",
    "#38b2a3",
  );
  const productivityCover = await createDemoSvg(
    "productividad-premium.svg",
    "Productividad premium",
    "#7ed8ca",
  );
  const resourceA = await createDemoPdf("guia-liderazgo.pdf", "Guía de Liderazgo", [
    "Guía de liderazgo digital",
    "Campus Elevate LMS",
  ]);
  const resourceB = await createDemoPdf("checklist-cloud.pdf", "Checklist Cloud", [
    "Checklist de arquitectura cloud",
    "Campus Elevate LMS",
  ]);
  const apkObjectKey = await createDemoApk();

  const [cover1, cover2, cover3, resourceAsset1, resourceAsset2, apkAsset] =
    await Promise.all([
      prisma.mediaAsset.create({
        data: {
          kind: AssetKind.IMAGE,
          provider: AssetProvider.LOCAL,
          bucket: "local",
          objectKey: leadershipCover,
          fileName: "liderazgo-digital.svg",
          mimeType: "image/svg+xml",
          sizeBytes: 2048,
          visibility: AssetVisibility.PUBLIC,
          uploadedById: admin.id,
        },
      }),
      prisma.mediaAsset.create({
        data: {
          kind: AssetKind.IMAGE,
          provider: AssetProvider.LOCAL,
          bucket: "local",
          objectKey: cloudCover,
          fileName: "arquitectura-cloud.svg",
          mimeType: "image/svg+xml",
          sizeBytes: 2048,
          visibility: AssetVisibility.PUBLIC,
          uploadedById: admin.id,
        },
      }),
      prisma.mediaAsset.create({
        data: {
          kind: AssetKind.IMAGE,
          provider: AssetProvider.LOCAL,
          bucket: "local",
          objectKey: productivityCover,
          fileName: "productividad-premium.svg",
          mimeType: "image/svg+xml",
          sizeBytes: 2048,
          visibility: AssetVisibility.PUBLIC,
          uploadedById: admin.id,
        },
      }),
      prisma.mediaAsset.create({
        data: {
          kind: AssetKind.DOCUMENT,
          provider: AssetProvider.LOCAL,
          bucket: "local",
          objectKey: resourceA,
          fileName: "guia-liderazgo.pdf",
          mimeType: "application/pdf",
          sizeBytes: 4096,
          visibility: AssetVisibility.PRIVATE,
          uploadedById: admin.id,
        },
      }),
      prisma.mediaAsset.create({
        data: {
          kind: AssetKind.DOCUMENT,
          provider: AssetProvider.LOCAL,
          bucket: "local",
          objectKey: resourceB,
          fileName: "checklist-cloud.pdf",
          mimeType: "application/pdf",
          sizeBytes: 4096,
          visibility: AssetVisibility.PRIVATE,
          uploadedById: admin.id,
        },
      }),
      prisma.mediaAsset.create({
        data: {
          kind: AssetKind.APK,
          provider: AssetProvider.LOCAL,
          bucket: "local",
          objectKey: apkObjectKey,
          fileName: "campus-elevate-v1.apk",
          mimeType: "application/vnd.android.package-archive",
          sizeBytes: 128,
          visibility: AssetVisibility.PUBLIC,
          uploadedById: admin.id,
        },
      }),
    ]);

  const publishedCourses = await Promise.all(
    [
      {
        title: "Liderazgo digital para equipos híbridos",
        shortDescription:
          "Domina conversaciones de alto impacto, priorización y seguimiento para equipos distribuidos.",
        longDescription:
          "Curso intensivo diseñado para líderes que necesitan organizar, motivar y medir resultados en equipos híbridos con herramientas modernas y una comunicación clara.",
        durationMinutes: 240,
        coverAssetId: cover1.id,
        categoryId: categoryRecords[0].id,
        teacherId: teachers[0].id,
        featured: true,
      },
      {
        title: "Arquitectura cloud segura en producción",
        shortDescription:
          "Aprende a diseñar una plataforma moderna con observabilidad, seguridad y despliegues confiables.",
        longDescription:
          "Curso orientado a equipos técnicos que necesitan desplegar aplicaciones reales con un enfoque de producción, automatización y resiliencia.",
        durationMinutes: 310,
        coverAssetId: cover2.id,
        categoryId: categoryRecords[1].id,
        teacherId: teachers[1].id,
        featured: true,
      },
    ].map((course) =>
      prisma.course.create({
        data: {
          slug: slugify(course.title),
          title: course.title,
          shortDescription: course.shortDescription,
          longDescription: course.longDescription,
          durationMinutes: course.durationMinutes,
          coverAssetId: course.coverAssetId,
          categoryId: course.categoryId,
          teacherId: course.teacherId,
          status: CourseStatus.PUBLISHED,
          featured: course.featured,
          publishedAt: new Date(),
        },
      }),
    ),
  );

  const draftCourse = await prisma.course.create({
    data: {
      slug: "rituales-de-productividad-ejecutiva",
      title: "Rituales de productividad ejecutiva",
      shortDescription:
        "Crea un sistema personal para priorizar, ejecutar y revisar resultados.",
      longDescription:
        "Curso en preparación con enfoque en hábitos, tableros operativos y revisión semanal.",
      durationMinutes: 180,
      coverAssetId: cover3.id,
      categoryId: categoryRecords[2].id,
      teacherId: teachers[0].id,
      status: CourseStatus.DRAFT,
    },
  });

  const videoSources = [
    "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  ];

  for (const course of publishedCourses) {
    const videoAssets = await Promise.all(
      videoSources.map((videoUrl, index) =>
        prisma.mediaAsset.create({
          data: {
            kind: AssetKind.VIDEO,
            provider: AssetProvider.S3,
            bucket: "external",
            objectKey: `external/${course.slug}/video-${index + 1}.mp4`,
            fileName: `video-${index + 1}.mp4`,
            mimeType: "video/mp4",
            sizeBytes: 0,
            visibility: AssetVisibility.PRIVATE,
            externalUrl: videoUrl,
            uploadedById: course.teacherId,
          },
        }),
      ),
    );

    await prisma.courseVideo.createMany({
      data: [
        "Introducción",
        "Video 2",
        "Video 3",
        "Video 4",
        "Video 5",
        "Cierre / conclusión",
      ].map((title, index) => ({
        courseId: course.id,
        position: index + 1,
        title,
        description: `${title} del curso ${course.title}.`,
        assetId: videoAssets[index].id,
        durationSeconds: 720,
      })),
    });

    await prisma.courseResource.createMany({
      data: [
        {
          courseId: course.id,
          title: "Guía de apoyo",
          description: "Material complementario descargable",
          assetId: resourceAsset1.id,
          sortOrder: 1,
        },
        {
          courseId: course.id,
          title: "Checklist operativa",
          description: "Resumen ejecutivo del contenido",
          assetId: resourceAsset2.id,
          sortOrder: 2,
        },
      ],
    });

    const exam = await prisma.exam.create({
      data: {
        courseId: course.id,
        isPublished: true,
      },
    });

    for (let questionIndex = 0; questionIndex < 10; questionIndex += 1) {
      const question = await prisma.examQuestion.create({
        data: {
          examId: exam.id,
          position: questionIndex + 1,
          prompt: `Pregunta ${questionIndex + 1} del curso ${course.title}`,
          explanation: "La respuesta correcta se basa en los conceptos trabajados durante el curso.",
          weight: 10,
        },
      });

      await prisma.examOption.createMany({
        data: [
          { questionId: question.id, position: 1, text: "Opción A", isCorrect: true },
          { questionId: question.id, position: 2, text: "Opción B", isCorrect: false },
          { questionId: question.id, position: 3, text: "Opción C", isCorrect: false },
          { questionId: question.id, position: 4, text: "Opción D", isCorrect: false },
        ],
      });
    }
  }

  const enrollments = await Promise.all([
    prisma.enrollment.create({
      data: {
        courseId: publishedCourses[0].id,
        studentId: students[0].id,
        status: EnrollmentStatus.COMPLETED,
        result: EnrollmentResult.PASSED,
        progressPercent: 100,
        completedAt: new Date(),
        passedAt: new Date(),
      },
    }),
    prisma.enrollment.create({
      data: {
        courseId: publishedCourses[0].id,
        studentId: students[1].id,
        status: EnrollmentStatus.IN_PROGRESS,
        result: EnrollmentResult.PENDING,
        progressPercent: 58,
      },
    }),
    prisma.enrollment.create({
      data: {
        courseId: publishedCourses[1].id,
        studentId: students[2].id,
        status: EnrollmentStatus.COMPLETED,
        result: EnrollmentResult.FAILED,
        progressPercent: 100,
        completedAt: new Date(),
      },
    }),
    prisma.enrollment.create({
      data: {
        courseId: publishedCourses[1].id,
        studentId: students[3].id,
        status: EnrollmentStatus.ENROLLED,
        result: EnrollmentResult.PENDING,
        progressPercent: 12,
      },
    }),
  ]);

  for (const enrollment of enrollments) {
    const videos = await prisma.courseVideo.findMany({
      where: { courseId: enrollment.courseId },
      orderBy: { position: "asc" },
    });

    for (const [index, video] of videos.entries()) {
      const completed =
        enrollment.progressPercent >= ((index + 1) / videos.length) * 100;
      await prisma.lessonProgress.create({
        data: {
          enrollmentId: enrollment.id,
          courseVideoId: video.id,
          progressPercent:
            enrollment.status === EnrollmentStatus.ENROLLED && index > 0
              ? 0
              : completed
                ? 100
                : Math.min(95, enrollment.progressPercent),
          lastPositionSeconds: completed ? 720 : 240,
          startedAt: new Date(),
          completedAt: completed ? new Date() : null,
        },
      });
    }
  }

  const firstCourseExam = await prisma.exam.findUniqueOrThrow({
    where: { courseId: publishedCourses[0].id },
    include: {
      questions: {
        include: {
          options: true,
        },
        orderBy: { position: "asc" },
      },
    },
  });

  const passedAttempt = await prisma.examAttempt.create({
    data: {
      examId: firstCourseExam.id,
      enrollmentId: enrollments[0].id,
      studentId: students[0].id,
      attemptNumber: 1,
      score: 100,
      percentage: 100,
      status: ExamAttemptStatus.PASSED,
      submittedAt: new Date(),
      answers: {
        create: firstCourseExam.questions.map((question) => ({
          questionId: question.id,
          selectedOptionId: question.options.find((option) => option.isCorrect)!.id,
          isCorrect: true,
        })),
      },
    },
  });

  const secondCourseExam = await prisma.exam.findUniqueOrThrow({
    where: { courseId: publishedCourses[1].id },
    include: {
      questions: {
        include: {
          options: true,
        },
        orderBy: { position: "asc" },
      },
    },
  });

  await prisma.examAttempt.create({
    data: {
      examId: secondCourseExam.id,
      enrollmentId: enrollments[2].id,
      studentId: students[2].id,
      attemptNumber: 1,
      score: 50,
      percentage: 50,
      status: ExamAttemptStatus.FAILED,
      submittedAt: new Date(),
      answers: {
        create: secondCourseExam.questions.map((question, index) => ({
          questionId: question.id,
          selectedOptionId: question.options[index % question.options.length].id,
          isCorrect: index === 0,
        })),
      },
    },
  });

  const certificateBuffer = await buildCertificatePdf({
    studentName: students[0].name ?? `${students[0].firstName} ${students[0].lastName}`,
    courseName: publishedCourses[0].title,
    teacherName: teachers[0].name ?? `${teachers[0].firstName} ${teachers[0].lastName}`,
    accreditationDate: passedAttempt.submittedAt ?? new Date(),
    folio: "CERT-2026-0001",
    score: 100,
    institutionName: env.PLATFORM_NAME,
  });

  const certificateObjectKey = "private/generated/cert-2026-0001.pdf";
  await writeFile(
    path.resolve(process.cwd(), env.STORAGE_LOCAL_ROOT, certificateObjectKey),
    certificateBuffer,
  );

  const certificateAsset = await prisma.mediaAsset.create({
    data: {
      kind: AssetKind.CERTIFICATE,
      provider: AssetProvider.LOCAL,
      bucket: "local",
      objectKey: certificateObjectKey,
      fileName: "cert-2026-0001.pdf",
      mimeType: "application/pdf",
      sizeBytes: certificateBuffer.byteLength,
      visibility: AssetVisibility.PRIVATE,
      uploadedById: admin.id,
    },
  });

  await prisma.certificate.create({
    data: {
      folio: "CERT-2026-0001",
      enrollmentId: enrollments[0].id,
      courseId: publishedCourses[0].id,
      studentId: students[0].id,
      teacherId: teachers[0].id,
      score: 100,
      pdfAssetId: certificateAsset.id,
    },
  });

  await prisma.homeBanner.createMany({
    data: [
      {
        title: "Aprende con rutas guiadas y certificados automáticos",
        subtitle:
          "Cursos premium, seguimiento real y control total para estudiantes, profesores y administración.",
        ctaLabel: "Explorar cursos",
        ctaUrl: "/cursos",
        imageAssetId: cover1.id,
        isActive: true,
        sortOrder: 1,
        updatedById: admin.id,
      },
      {
        title: "Nueva app Android disponible",
        subtitle:
          "Descarga la versión más reciente de la app institucional y sigue tu formación desde cualquier lugar.",
        ctaLabel: "Descargar APK",
        ctaUrl: "/apk",
        imageAssetId: cover2.id,
        isActive: true,
        sortOrder: 2,
        updatedById: admin.id,
      },
    ],
  });

  await prisma.apkVersion.create({
    data: {
      version: "1.0.0",
      versionCode: 100,
      notes:
        "Primera versión con acceso móvil a cursos, progreso persistente y descarga guiada.",
      releaseDate: new Date(),
      assetId: apkAsset.id,
      isActive: true,
      fileSizeBytes: apkAsset.sizeBytes,
      updatedById: admin.id,
    },
  });

  await prisma.platformSetting.createMany({
    data: [
      {
        key: "requireCourseApproval",
        valueJson: { enabled: false },
        updatedById: admin.id,
      },
      {
        key: "defaultExamAttempts",
        valueJson: { value: 1 },
        updatedById: admin.id,
      },
      {
        key: "apkSecurityNotice",
        valueJson: {
          text: "La APK se distribuye fuera de Play Store. Instala solo archivos emitidos por la institución.",
        },
        updatedById: admin.id,
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: students[0].id,
        type: NotificationType.SUCCESS,
        title: "Certificado disponible",
        body: "Tu certificado ya está listo para descarga.",
        linkUrl: "/alumno/certificados",
      },
      {
        userId: teachers[0].id,
        type: NotificationType.INFO,
        title: "Nuevo estudiante inscrito",
        body: "Lucía Martínez se inscribió en tu curso de liderazgo digital.",
        linkUrl: `/profesor/cursos/${publishedCourses[0].id}`,
      },
    ],
  });

  await prisma.activityLog.createMany({
    data: [
      {
        actorUserId: admin.id,
        action: "SEED_BOOTSTRAP",
        entityType: "SYSTEM",
        entityId: "seed",
        description: "Datos de ejemplo creados correctamente.",
      },
      {
        actorUserId: teachers[0].id,
        action: "COURSE_PUBLISHED",
        entityType: "COURSE",
        entityId: publishedCourses[0].id,
        description: "Curso publicado en el catálogo.",
      },
      {
        actorUserId: students[0].id,
        action: "EXAM_PASSED",
        entityType: "EXAM_ATTEMPT",
        entityId: passedAttempt.id,
        description: "Examen aprobado con 100/100.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Dirección Académica",
      email: "academico@campuselevate.local",
      message: "¿Pueden habilitar una categoría adicional para diplomados?",
      status: ContactMessageStatus.NEW,
    },
  });

  console.log("Seed completado.");
  console.log(`Admin: ${env.DEFAULT_ADMIN_EMAIL} / ${env.DEFAULT_ADMIN_PASSWORD}`);
  console.log(`Profesores y alumnos demo usan: ${demoPassword}`);
  console.log(`Curso borrador creado: ${draftCourse.title}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
