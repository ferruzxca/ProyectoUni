"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AssetKind, AssetProvider, AssetVisibility } from "@prisma/client";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { uploadBuffer } from "@/src/lib/storage";
import { requireSession } from "@/src/modules/auth/session";

const bannerSchema = z.object({
  title: z.string().min(4),
  subtitle: z.string().optional(),
  ctaLabel: z.string().optional(),
  ctaUrl: z.string().optional(),
  sortOrder: z.coerce.number().int().min(1),
  imageUrl: z.string().optional(),
});

const settingSchema = z.object({
  key: z.string().min(2),
  value: z.string().min(1),
});

async function createImageAssetFromBanner(input: {
  actorUserId: string;
  imageFile?: File | null;
  imageUrl?: string;
}) {
  if (input.imageFile && input.imageFile.size > 0) {
    const buffer = Buffer.from(await input.imageFile.arrayBuffer());
    const uploaded = await uploadBuffer({
      buffer,
      fileName: input.imageFile.name,
      contentType: input.imageFile.type || "image/png",
      kind: "IMAGE",
      visibility: "PUBLIC",
      prefix: "site-banners",
    });

    return db.mediaAsset.create({
      data: {
        kind: AssetKind.IMAGE,
        provider:
          env.STORAGE_DRIVER === "local" ? AssetProvider.LOCAL : AssetProvider.S3,
        bucket: uploaded.bucket,
        objectKey: uploaded.objectKey,
        fileName: input.imageFile.name,
        mimeType: input.imageFile.type || "image/png",
        sizeBytes: uploaded.sizeBytes,
        visibility: AssetVisibility.PUBLIC,
        uploadedById: input.actorUserId,
      },
    });
  }

  if (input.imageUrl) {
    return db.mediaAsset.create({
      data: {
        kind: AssetKind.IMAGE,
        provider: AssetProvider.S3,
        bucket: "external",
        objectKey: `site-banners/${Date.now()}`,
        fileName: input.imageUrl.split("/").pop() ?? "banner.png",
        mimeType: "image/png",
        sizeBytes: 0,
        visibility: AssetVisibility.PUBLIC,
        externalUrl: input.imageUrl,
        uploadedById: input.actorUserId,
      },
    });
  }

  return null;
}

export async function createBannerAction(formData: FormData) {
  const session = await requireSession(["SUPER_ADMIN"]);
  const parsed = bannerSchema.parse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle"),
    ctaLabel: formData.get("ctaLabel"),
    ctaUrl: formData.get("ctaUrl"),
    sortOrder: formData.get("sortOrder"),
    imageUrl: formData.get("imageUrl"),
  });

  const imageAsset = await createImageAssetFromBanner({
    actorUserId: session.user.id,
    imageFile: (formData.get("imageFile") as File | null) ?? null,
    imageUrl: parsed.imageUrl,
  });

  await db.homeBanner.create({
    data: {
      title: parsed.title,
      subtitle: parsed.subtitle,
      ctaLabel: parsed.ctaLabel,
      ctaUrl: parsed.ctaUrl,
      sortOrder: parsed.sortOrder,
      isActive: true,
      imageAssetId: imageAsset?.id,
      updatedById: session.user.id,
    },
  });

  revalidatePath("/admin/sitio");
  revalidatePath("/");
}

export async function upsertPlatformSettingAction(formData: FormData) {
  const session = await requireSession(["SUPER_ADMIN"]);
  const parsed = settingSchema.parse({
    key: formData.get("key"),
    value: formData.get("value"),
  });

  await db.platformSetting.upsert({
    where: { key: parsed.key },
    create: {
      key: parsed.key,
      valueJson: { value: parsed.value },
      updatedById: session.user.id,
    },
    update: {
      valueJson: { value: parsed.value },
      updatedById: session.user.id,
    },
  });

  revalidatePath("/admin/sitio");
  revalidatePath("/apk");
}
