import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, notificationsTable } from "@workspace/db";
import {
  GetNotificationsResponse,
  CreateNotificationBody,
  DeleteNotificationParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/notifications", async (_req, res): Promise<void> => {
  const notifications = await db.select().from(notificationsTable).orderBy(notificationsTable.createdAt);
  const mapped = notifications.map((n) => ({
    id: n.id,
    title: n.title,
    content: n.content ?? undefined,
    fileUrl: n.fileUrl ?? undefined,
    fileType: n.fileType ?? undefined,
    createdAt: n.createdAt.toISOString(),
  }));
  res.json(GetNotificationsResponse.parse(mapped));
});

router.post("/notifications", async (req, res): Promise<void> => {
  const parsed = CreateNotificationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [notification] = await db.insert(notificationsTable).values(parsed.data).returning();
  res.status(201).json({
    id: notification.id,
    title: notification.title,
    content: notification.content ?? undefined,
    fileUrl: notification.fileUrl ?? undefined,
    fileType: notification.fileType ?? undefined,
    createdAt: notification.createdAt.toISOString(),
  });
});

router.delete("/notifications/:id", async (req, res): Promise<void> => {
  const params = DeleteNotificationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [notification] = await db.delete(notificationsTable).where(eq(notificationsTable.id, params.data.id)).returning();
  if (!notification) {
    res.status(404).json({ error: "Notification not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
