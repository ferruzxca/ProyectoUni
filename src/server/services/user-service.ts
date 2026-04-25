import { randomUUID } from "node:crypto";
import { RoleSlug, UserStatus } from "@prisma/client";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { hashPassword } from "@/src/lib/hash";
import { sendPasswordResetEmail } from "@/src/lib/mail";
import { recordActivity } from "@/src/server/services/activity-service";
import { ensureCoreRoles } from "@/src/server/services/bootstrap-service";

export async function registerStudent(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
}) {
  await ensureCoreRoles();

  const existing = await db.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (existing) {
    throw new Error("Ya existe una cuenta registrada con ese correo.");
  }

  const role = await db.role.findUnique({
    where: { slug: RoleSlug.STUDENT },
  });

  if (!role) {
    throw new Error("No existe el rol STUDENT en la base de datos.");
  }

  const user = await db.user.create({
    data: {
      email: input.email.toLowerCase(),
      name: `${input.firstName} ${input.lastName}`,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      passwordHash: await hashPassword(input.password),
      roleId: role.id,
      status: UserStatus.ACTIVE,
      studentProfile: {
        create: {},
      },
    },
  });

  await recordActivity({
    actorUserId: user.id,
    action: "USER_REGISTERED",
    entityType: "USER",
    entityId: user.id,
    description: "Nueva cuenta de estudiante registrada",
  });

  return user;
}

export async function createPasswordResetRequest(email: string) {
  const user = await db.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    return;
  }

  await db.passwordResetToken.deleteMany({
    where: { userId: user.id },
  });

  const token = randomUUID();
  await db.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  const resetUrl = `${env.APP_URL}/restablecer-contrasena?token=${token}`;

  await sendPasswordResetEmail({
    to: user.email,
    name: user.firstName,
    resetUrl,
  });

  await recordActivity({
    actorUserId: user.id,
    action: "PASSWORD_RESET_REQUESTED",
    entityType: "USER",
    entityId: user.id,
    description: "Solicitud de reseteo de contraseña creada",
  });
}

export async function resetPasswordFromToken(input: {
  token: string;
  password: string;
}) {
  const tokenRecord = await db.passwordResetToken.findUnique({
    where: { token: input.token },
    include: { user: true },
  });

  if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
    throw new Error("El enlace de recuperación ya no es válido.");
  }

  await db.user.update({
    where: { id: tokenRecord.userId },
    data: {
      passwordHash: await hashPassword(input.password),
    },
  });

  await db.passwordResetToken.delete({
    where: { id: tokenRecord.id },
  });

  await recordActivity({
    actorUserId: tokenRecord.userId,
    action: "PASSWORD_RESET_COMPLETED",
    entityType: "USER",
    entityId: tokenRecord.userId,
    description: "Contraseña actualizada desde flujo de recuperación",
  });
}

export async function updateOwnProfile(input: {
  userId: string;
  role: "STUDENT" | "TEACHER" | "SUPER_ADMIN";
  firstName: string;
  lastName: string;
  phone?: string;
  bio?: string;
  company?: string;
  occupation?: string;
  headline?: string;
  expertise?: string;
  position?: string;
}) {
  await db.user.update({
    where: { id: input.userId },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      name: `${input.firstName} ${input.lastName}`,
      phone: input.phone,
      studentProfile:
        input.role === "STUDENT"
          ? {
              upsert: {
                create: {
                  bio: input.bio,
                  company: input.company,
                  occupation: input.occupation,
                },
                update: {
                  bio: input.bio,
                  company: input.company,
                  occupation: input.occupation,
                },
              },
            }
          : undefined,
      teacherProfile:
        input.role === "TEACHER"
          ? {
              upsert: {
                create: {
                  bio: input.bio,
                  headline: input.headline,
                  expertise: input.expertise,
                },
                update: {
                  bio: input.bio,
                  headline: input.headline,
                  expertise: input.expertise,
                },
              },
            }
          : undefined,
      adminProfile:
        input.role === "SUPER_ADMIN"
          ? {
              upsert: {
                create: {
                  position: input.position,
                },
                update: {
                  position: input.position,
                },
              },
            }
          : undefined,
    },
  });
}

export async function updateUserByAdmin(input: {
  actorUserId: string;
  userId: string;
  roleSlug: RoleSlug;
  status: UserStatus;
}) {
  const role = await db.role.findUnique({
    where: { slug: input.roleSlug },
  });

  if (!role) {
    throw new Error("Rol inválido.");
  }

  const user = await db.user.update({
    where: { id: input.userId },
    data: {
      roleId: role.id,
      status: input.status,
    },
  });

  await recordActivity({
    actorUserId: input.actorUserId,
    action: "USER_UPDATED_BY_ADMIN",
    entityType: "USER",
    entityId: user.id,
    description: "Rol o estado de usuario actualizado por administración",
    metadataJson: {
      roleSlug: input.roleSlug,
      status: input.status,
    },
  });

  return user;
}
