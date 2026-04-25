import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { getCurrentSession } from "@/src/modules/auth/session";

export async function GET(
  request: Request,
  context: { params: Promise<{ folio: string }> },
) {
  const session = await getCurrentSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { folio } = await context.params;
  const certificate = await db.certificate.findUnique({
    where: { folio },
  });

  if (!certificate) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }

  if (
    session.user.role !== "SUPER_ADMIN" &&
    certificate.studentId !== session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.redirect(new URL(`/api/media/${certificate.pdfAssetId}`, request.url));
}
