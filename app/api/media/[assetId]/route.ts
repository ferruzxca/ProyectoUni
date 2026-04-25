import { NextResponse } from "next/server";
import { readAssetBuffer } from "@/src/lib/storage";
import { db } from "@/src/lib/db";
import { getCurrentSession } from "@/src/modules/auth/session";

export async function GET(
  request: Request,
  context: { params: Promise<{ assetId: string }> },
) {
  const { assetId } = await context.params;
  const session = await getCurrentSession();

  const asset = await db.mediaAsset.findUnique({
    where: { id: assetId },
    include: {
      courseCoverUsages: true,
      bannerUsages: true,
      apkUsages: true,
      videoUsages: {
        include: {
          course: {
            include: {
              enrollments: session?.user
                ? {
                    where: { studentId: session.user.id },
                  }
                : false,
            },
          },
        },
      },
      resourceUsages: {
        include: {
          course: {
            include: {
              enrollments: session?.user
                ? {
                    where: { studentId: session.user.id },
                  }
                : false,
            },
          },
        },
      },
      certificateUsages: true,
    },
  });

  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const isPublicAsset =
    asset.visibility === "PUBLIC" ||
    asset.bannerUsages.length > 0 ||
    asset.apkUsages.length > 0 ||
    asset.courseCoverUsages.some((course) => course.status === "PUBLISHED");

  let allowed = isPublicAsset;

  if (!allowed && session?.user) {
    if (session.user.role === "SUPER_ADMIN") {
      allowed = true;
    }

    if (!allowed) {
      allowed =
        asset.videoUsages.some(
          (video) =>
            video.course.teacherId === session.user.id ||
            video.course.enrollments.length > 0,
        ) ||
        asset.resourceUsages.some(
          (resource) =>
            resource.course.teacherId === session.user.id ||
            resource.course.enrollments.length > 0,
        ) ||
        asset.certificateUsages.some((certificate) => certificate.studentId === session.user.id);
    }
  }

  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (asset.externalUrl) {
    return NextResponse.redirect(asset.externalUrl);
  }

  const file = await readAssetBuffer(asset);
  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  return new NextResponse(file.buffer, {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `inline; filename="${asset.fileName}"`,
      "Cache-Control": isPublicAsset ? "public, max-age=86400" : "private, no-store",
    },
  });
}
