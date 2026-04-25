"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AssetKind, AssetProvider, AssetVisibility } from "@prisma/client";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { uploadBuffer } from "@/src/lib/storage";
import { requireSession } from "@/src/modules/auth/session";

const apkSchema = z.object({
  version: z.string().min(3),
  versionCode: z.coerce.number().int().min(1),
  notes: z.string().min(10),
  releaseDate: z.string().min(4),
  externalUrl: z.string().optional(),
  isActive: z.union([z.literal("on"), z.literal("off"), z.literal("")]).optional(),
});

export async function createApkVersionAction(formData: FormData) {
  const session = await requireSession(["SUPER_ADMIN"]);
  const parsed = apkSchema.parse({
    version: formData.get("version"),
    versionCode: formData.get("versionCode"),
    notes: formData.get("notes"),
    releaseDate: formData.get("releaseDate"),
    externalUrl: formData.get("externalUrl"),
    isActive: formData.get("isActive"),
  });

  let assetId: string | undefined;
  let fileSizeBytes = 0;

  const apkFile = (formData.get("apkFile") as File | null) ?? null;
  if (apkFile && apkFile.size > 0) {
    const buffer = Buffer.from(await apkFile.arrayBuffer());
    const uploaded = await uploadBuffer({
      buffer,
      fileName: apkFile.name,
      contentType:
        apkFile.type || "application/vnd.android.package-archive",
      kind: "APK",
      visibility: "PUBLIC",
      prefix: "apk",
    });
    fileSizeBytes = uploaded.sizeBytes;
    const asset = await db.mediaAsset.create({
      data: {
        kind: AssetKind.APK,
        provider:
          env.STORAGE_DRIVER === "local" ? AssetProvider.LOCAL : AssetProvider.S3,
        bucket: uploaded.bucket,
        objectKey: uploaded.objectKey,
        fileName: apkFile.name,
        mimeType:
          apkFile.type || "application/vnd.android.package-archive",
        sizeBytes: uploaded.sizeBytes,
        visibility: AssetVisibility.PUBLIC,
        uploadedById: session.user.id,
      },
    });
    assetId = asset.id;
  }

  if (parsed.isActive === "on") {
    await db.apkVersion.updateMany({
      data: { isActive: false },
    });
  }

  await db.apkVersion.create({
    data: {
      version: parsed.version,
      versionCode: parsed.versionCode,
      notes: parsed.notes,
      releaseDate: new Date(parsed.releaseDate),
      externalUrl: parsed.externalUrl,
      isActive: parsed.isActive === "on",
      assetId,
      fileSizeBytes,
      updatedById: session.user.id,
    },
  });

  revalidatePath("/admin/apk");
  revalidatePath("/apk");
  revalidatePath("/");
}
