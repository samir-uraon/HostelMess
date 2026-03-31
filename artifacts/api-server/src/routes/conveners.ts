import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, convenersTable } from "@workspace/db";
import {
  GetConvenersResponse,
  CreateConvenerBody,
  UpdateConvenerParams,
  UpdateConvenerBody,
  UpdateConvenerResponse,
  DeleteConvenerParams,
  ConvenerLoginBody,
  ConvenerLoginResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/conveners", async (_req, res): Promise<void> => {
  const conveners = await db.select().from(convenersTable).orderBy(convenersTable.createdAt);
  const mapped = conveners.map((c) => ({
    id: c.id,
    name: c.name,
    section: c.section,
    phone: c.phone ?? undefined,
    email: c.email ?? undefined,
    isActive: c.isActive,
    createdAt: c.createdAt.toISOString(),
  }));
  res.json(GetConvenersResponse.parse(mapped));
});

router.post("/conveners", async (req, res): Promise<void> => {
  const parsed = CreateConvenerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [convener] = await db.insert(convenersTable).values(parsed.data).returning();
  res.status(201).json({
    id: convener.id,
    name: convener.name,
    section: convener.section,
    phone: convener.phone ?? undefined,
    email: convener.email ?? undefined,
    isActive: convener.isActive,
    createdAt: convener.createdAt.toISOString(),
  });
});

router.put("/conveners/:id", async (req, res): Promise<void> => {
  const params = UpdateConvenerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateConvenerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.section !== undefined) updateData.section = parsed.data.section;
  if (parsed.data.phone !== undefined) updateData.phone = parsed.data.phone;
  if (parsed.data.email !== undefined) updateData.email = parsed.data.email;
  if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive;

  const [convener] = await db
    .update(convenersTable)
    .set(updateData)
    .where(eq(convenersTable.id, params.data.id))
    .returning();

  if (!convener) {
    res.status(404).json({ error: "Convener not found" });
    return;
  }
  res.json(UpdateConvenerResponse.parse({
    id: convener.id,
    name: convener.name,
    section: convener.section,
    phone: convener.phone ?? undefined,
    email: convener.email ?? undefined,
    isActive: convener.isActive,
    createdAt: convener.createdAt.toISOString(),
  }));
});

router.delete("/conveners/:id", async (req, res): Promise<void> => {
  const params = DeleteConvenerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [convener] = await db.delete(convenersTable).where(eq(convenersTable.id, params.data.id)).returning();
  if (!convener) {
    res.status(404).json({ error: "Convener not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/convener/login", async (req, res): Promise<void> => {
  const parsed = ConvenerLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [convener] = await db
    .select()
    .from(convenersTable)
    .where(eq(convenersTable.id, parsed.data.convenerId));

  if (!convener || convener.password !== parsed.data.password) {
    res.json(ConvenerLoginResponse.parse({ success: false, message: "Invalid credentials" }));
    return;
  }
  res.json(ConvenerLoginResponse.parse({
    success: true,
    convener: {
      id: convener.id,
      name: convener.name,
      section: convener.section,
      phone: convener.phone ?? undefined,
      email: convener.email ?? undefined,
      isActive: convener.isActive,
      createdAt: convener.createdAt.toISOString(),
    },
  }));
});

export default router;
