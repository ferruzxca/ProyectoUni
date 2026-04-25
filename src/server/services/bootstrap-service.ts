import { RoleSlug, UserStatus } from "@prisma/client";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { hashPassword } from "@/src/lib/hash";

const coreRoles = [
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
];

export async function ensureCoreRoles() {
  await Promise.all(
    coreRoles.map((role) =>
      db.role.upsert({
        where: { slug: role.slug },
        update: {
          name: role.name,
          description: role.description,
        },
        create: role,
      }),
    ),
  );
}

export async function ensureBootstrapAdmin() {
  await ensureCoreRoles();

  const adminEmail = env.DEFAULT_ADMIN_EMAIL.toLowerCase();
  const existingAdmin = await db.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    return existingAdmin;
  }

  const adminRole = await db.role.findUnique({
    where: { slug: RoleSlug.SUPER_ADMIN },
  });

  if (!adminRole) {
    throw new Error("No fue posible inicializar el rol de super administrador.");
  }

  return db.user.create({
    data: {
      email: adminEmail,
      name: "Super Administrador",
      firstName: "Super",
      lastName: "Administrador",
      passwordHash: await hashPassword(env.DEFAULT_ADMIN_PASSWORD),
      status: UserStatus.ACTIVE,
      roleId: adminRole.id,
      adminProfile: {
        create: {
          position: "Dirección de plataforma",
          notes: "Usuario bootstrap automático",
        },
      },
    },
  });
}
