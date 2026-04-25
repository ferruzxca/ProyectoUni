import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET() {
  const userCount = await db.user.count();
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    users: userCount,
  });
}
