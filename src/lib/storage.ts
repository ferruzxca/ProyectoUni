import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { MediaAsset } from "@prisma/client";
import { env } from "@/src/lib/env";

const maxFileSizeByKind = {
  AVATAR: 2 * 1024 * 1024,
  IMAGE: 5 * 1024 * 1024,
  VIDEO: 1_000 * 1024 * 1024,
  DOCUMENT: 20 * 1024 * 1024,
  CERTIFICATE: 10 * 1024 * 1024,
  APK: 500 * 1024 * 1024,
};

const allowedMimeByKind = {
  AVATAR: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
  IMAGE: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
  VIDEO: ["video/mp4", "video/webm", "video/quicktime"],
  DOCUMENT: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
  ],
  CERTIFICATE: ["application/pdf"],
  APK: ["application/vnd.android.package-archive", "application/octet-stream"],
} satisfies Record<string, string[]>;

export type AssetKindInput = keyof typeof maxFileSizeByKind;
export type VisibilityInput = "PUBLIC" | "PRIVATE";

function getS3Client() {
  return new S3Client({
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT || undefined,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials:
      env.S3_ACCESS_KEY && env.S3_SECRET_KEY
        ? {
            accessKeyId: env.S3_ACCESS_KEY,
            secretAccessKey: env.S3_SECRET_KEY,
          }
        : undefined,
  });
}

export function assetRoutePath(assetId: string) {
  return `/api/media/${assetId}`;
}

export function assertAllowedUpload(kind: AssetKindInput, mimeType: string, size: number) {
  const allowed = allowedMimeByKind[kind];
  const maxFileSize = maxFileSizeByKind[kind];

  if (!allowed.includes(mimeType)) {
    throw new Error(`Tipo de archivo no permitido para ${kind.toLowerCase()}`);
  }

  if (size > maxFileSize) {
    throw new Error(
      `El archivo excede el tamaño máximo permitido (${Math.round(maxFileSize / 1024 / 1024)} MB)`,
    );
  }
}

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
}

function buildLocalPath(objectKey: string) {
  return path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    env.STORAGE_LOCAL_ROOT,
    objectKey,
  );
}

export async function uploadBuffer(input: {
  buffer: Buffer;
  fileName: string;
  contentType: string;
  kind: AssetKindInput;
  visibility: VisibilityInput;
  prefix: string;
}) {
  assertAllowedUpload(input.kind, input.contentType, input.buffer.byteLength);

  const safeName = sanitizeFileName(input.fileName);
  const objectKey = `${input.visibility === "PUBLIC" ? "public" : "private"}/${input.prefix}/${randomUUID()}-${safeName}`;

  if (env.STORAGE_DRIVER === "local") {
    const absolutePath = buildLocalPath(objectKey);
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, input.buffer);

    return {
      bucket: "local",
      objectKey,
      sizeBytes: input.buffer.byteLength,
    };
  }

  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: objectKey,
      Body: input.buffer,
      ContentType: input.contentType,
    }),
  );

  return {
    bucket: env.S3_BUCKET,
    objectKey,
    sizeBytes: input.buffer.byteLength,
  };
}

export async function readAssetBuffer(asset: Pick<
  MediaAsset,
  "provider" | "bucket" | "objectKey" | "mimeType" | "externalUrl"
>) {
  if (asset.externalUrl) {
    return null;
  }

  if (asset.provider === "LOCAL") {
    const buffer = await readFile(buildLocalPath(asset.objectKey));
    return {
      buffer,
      contentType: asset.mimeType,
    };
  }

  const client = getS3Client();
  const response = await client.send(
    new GetObjectCommand({
      Bucket: asset.bucket,
      Key: asset.objectKey,
    }),
  );
  const chunks = await response.Body?.transformToByteArray();
  if (!chunks) {
    return null;
  }

  return {
    buffer: Buffer.from(chunks),
    contentType: asset.mimeType,
  };
}

export async function createSignedMediaUrl(
  asset: Pick<
    MediaAsset,
    "provider" | "bucket" | "objectKey" | "externalUrl"
  >,
  expiresIn = 900,
) {
  if (asset.externalUrl) {
    return asset.externalUrl;
  }

  if (asset.provider === "LOCAL") {
    return null;
  }

  return getSignedUrl(
    getS3Client(),
    new GetObjectCommand({
      Bucket: asset.bucket,
      Key: asset.objectKey,
    }),
    { expiresIn },
  );
}
