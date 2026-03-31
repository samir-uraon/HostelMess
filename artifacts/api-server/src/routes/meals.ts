import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, mealsTable, convenersTable } from "@workspace/db";
import {
  GetMealsQueryParams,
  GetMealsResponse,
  CreateMealBody,
  UpdateMealParams,
  UpdateMealBody,
  UpdateMealResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/meals", async (req, res): Promise<void> => {
  const qp = GetMealsQueryParams.safeParse(req.query);
  const meals = await db
    .select({
      id: mealsTable.id,
      convenerId: mealsTable.convenerId,
      convenerName: convenersTable.name,
      date: mealsTable.date,
      mealType: mealsTable.mealType,
      items: mealsTable.items,
      description: mealsTable.description,
      createdAt: mealsTable.createdAt,
    })
    .from(mealsTable)
    .leftJoin(convenersTable, eq(mealsTable.convenerId, convenersTable.id))
    .orderBy(mealsTable.date);

  let filtered = meals;
  if (qp.success && qp.data.date) {
    filtered = meals.filter((m) => m.date === qp.data.date);
  }

  const mapped = filtered.map((m) => ({
    id: m.id,
    convenerId: m.convenerId,
    convenerName: m.convenerName ?? "Unknown",
    date: m.date,
    mealType: m.mealType,
    items: m.items,
    description: m.description ?? undefined,
    createdAt: m.createdAt.toISOString(),
  }));

  res.json(GetMealsResponse.parse(mapped));
});

router.post("/meals", async (req, res): Promise<void> => {
  const parsed = CreateMealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [convener] = await db.select().from(convenersTable).where(eq(convenersTable.id, parsed.data.convenerId));
  const [meal] = await db.insert(mealsTable).values(parsed.data).returning();
  res.status(201).json({
    id: meal.id,
    convenerId: meal.convenerId,
    convenerName: convener?.name ?? "Unknown",
    date: meal.date,
    mealType: meal.mealType,
    items: meal.items,
    description: meal.description ?? undefined,
    createdAt: meal.createdAt.toISOString(),
  });
});

router.put("/meals/:id", async (req, res): Promise<void> => {
  const params = UpdateMealParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.date !== undefined) updateData.date = parsed.data.date;
  if (parsed.data.mealType !== undefined) updateData.mealType = parsed.data.mealType;
  if (parsed.data.items !== undefined) updateData.items = parsed.data.items;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;

  const [meal] = await db
    .update(mealsTable)
    .set(updateData)
    .where(eq(mealsTable.id, params.data.id))
    .returning();

  if (!meal) {
    res.status(404).json({ error: "Meal not found" });
    return;
  }

  const [convener] = await db.select().from(convenersTable).where(eq(convenersTable.id, meal.convenerId));

  res.json(UpdateMealResponse.parse({
    id: meal.id,
    convenerId: meal.convenerId,
    convenerName: convener?.name ?? "Unknown",
    date: meal.date,
    mealType: meal.mealType,
    items: meal.items,
    description: meal.description ?? undefined,
    createdAt: meal.createdAt.toISOString(),
  }));
});

export default router;
