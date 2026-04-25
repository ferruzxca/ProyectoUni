"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { RoleSlug, UserStatus } from "@prisma/client";
import { requireSession } from "@/src/modules/auth/session";
import { updateOwnProfile, updateUserByAdmin } from "@/src/server/services/user-service";

const ownProfileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().optional(),
  bio: z.string().optional(),
  company: z.string().optional(),
  occupation: z.string().optional(),
  headline: z.string().optional(),
  expertise: z.string().optional(),
  position: z.string().optional(),
  path: z.string().min(1),
});

const adminUserSchema = z.object({
  userId: z.string().min(1),
  roleSlug: z.nativeEnum(RoleSlug),
  status: z.nativeEnum(UserStatus),
});

export async function updateOwnProfileAction(formData: FormData) {
  const session = await requireSession();
  const parsed = ownProfileSchema.parse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    bio: formData.get("bio"),
    company: formData.get("company"),
    occupation: formData.get("occupation"),
    headline: formData.get("headline"),
    expertise: formData.get("expertise"),
    position: formData.get("position"),
    path: formData.get("path"),
  });

  await updateOwnProfile({
    userId: session.user.id,
    role: session.user.role,
    ...parsed,
  });

  revalidatePath(parsed.path);
}

export async function updateUserByAdminAction(formData: FormData) {
  const session = await requireSession(["SUPER_ADMIN"]);
  const parsed = adminUserSchema.parse({
    userId: formData.get("userId"),
    roleSlug: formData.get("roleSlug"),
    status: formData.get("status"),
  });

  await updateUserByAdmin({
    actorUserId: session.user.id,
    ...parsed,
  });

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin");
}
