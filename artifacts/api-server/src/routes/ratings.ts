import { Router, type IRouter } from "express";
import { db, ratingsTable, mealsTable, convenersTable } from "@workspace/db";
import { eq, avg, count, desc } from "drizzle-orm";
import {
  GetRatingsResponse,
  CreateRatingBody,
  GetTopMealsResponse,
  GetRatingsSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ratings", async (_req, res): Promise<void> => {
  const ratings = await db.select().from(ratingsTable).orderBy(ratingsTable.createdAt);
  const mapped = ratings.map((r) => ({
    id: r.id,
    mealId: r.mealId,
    score: r.score,
    comment: r.comment ?? undefined,
    raterName: r.raterName ?? undefined,
    createdAt: r.createdAt.toISOString(),
  }));
  res.json(GetRatingsResponse.parse(mapped));
});

router.post("/ratings", async (req, res): Promise<void> => {
  const parsed = CreateRatingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [rating] = await db.insert(ratingsTable).values(parsed.data).returning();
  res.status(201).json({
    id: rating.id,
    mealId: rating.mealId,
    score: rating.score,
    comment: rating.comment ?? undefined,
    raterName: rating.raterName ?? undefined,
    createdAt: rating.createdAt.toISOString(),
  });
});

router.get("/ratings/top-meals", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      mealId: mealsTable.id,
      mealItems: mealsTable.items,
      mealType: mealsTable.mealType,
      date: mealsTable.date,
      convenerId: convenersTable.id,
      convenerName: convenersTable.name,
      convenerSection: convenersTable.section,
      averageScore: avg(ratingsTable.score),
      ratingCount: count(ratingsTable.id),
    })
    .from(ratingsTable)
    .leftJoin(mealsTable, eq(ratingsTable.mealId, mealsTable.id))
    .leftJoin(convenersTable, eq(mealsTable.convenerId, convenersTable.id))
    .groupBy(mealsTable.id, mealsTable.items, mealsTable.mealType, mealsTable.date, convenersTable.id, convenersTable.name, convenersTable.section)
    .orderBy(desc(count(ratingsTable.id)))
    .limit(10);

  const mapped = rows.map((r) => ({
    mealId: r.mealId ?? 0,
    mealItems: r.mealItems ?? "",
    mealType: r.mealType ?? "",
    date: r.date ?? "",
    convenerId: r.convenerId ?? 0,
    convenerName: r.convenerName ?? "Unknown",
    convenerSection: r.convenerSection ?? "",
    averageScore: parseFloat(r.averageScore ?? "0"),
    ratingCount: Number(r.ratingCount),
  }));

  res.json(GetTopMealsResponse.parse(mapped));
});

router.get("/ratings/summary", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      convenerId: convenersTable.id,
      convenerName: convenersTable.name,
      convenerSection: convenersTable.section,
      totalRatings: count(ratingsTable.id),
      averageScore: avg(ratingsTable.score),
    })
    .from(ratingsTable)
    .leftJoin(mealsTable, eq(ratingsTable.mealId, mealsTable.id))
    .leftJoin(convenersTable, eq(mealsTable.convenerId, convenersTable.id))
    .groupBy(convenersTable.id, convenersTable.name, convenersTable.section)
    .orderBy(desc(count(ratingsTable.id)));

  const mapped = rows.map((r) => ({
    convenerId: r.convenerId ?? 0,
    convenerName: r.convenerName ?? "Unknown",
    convenerSection: r.convenerSection ?? "",
    totalRatings: Number(r.totalRatings),
    averageScore: parseFloat(r.averageScore ?? "0"),
  }));

  res.json(GetRatingsSummaryResponse.parse(mapped));
});

export default router;
