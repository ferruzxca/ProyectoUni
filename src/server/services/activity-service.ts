import type { Prisma } from "@prisma/client";
import { db } from "@/src/lib/db";
import { logger } from "@/src/lib/logger";

export async function recordActivity(input: {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  metadataJson?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  try {
    await db.activityLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        description: input.description,
        metadataJson: input.metadataJson as Prisma.InputJsonValue | undefined,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      },
    });
  } catch (error) {
    logger.error({ error }, "No se pudo registrar activity_log");
  }
}
