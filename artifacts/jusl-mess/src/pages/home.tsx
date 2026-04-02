import { Layout } from "@/components/layout";
import { format } from "date-fns";
import { useGetMeals, useGetTopMeals, useGetRatingsSummary, getGetMealsQueryKey, getGetTopMealsQueryKey, getGetRatingsSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Trophy, ArrowRight, UtensilsCrossed, Calendar, ChefHat, History, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const MEAL_ORDER = ["Breakfast", "Lunch", "Dinner", "Late Dinner"];

const mealConfig: Record<string, { label: string; badgeClass: string; icon: string }> = {
  "Breakfast":   { label: "Breakfast",   badgeClass: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-600",    icon: "🌅" },
  "Lunch":       { label: "Lunch",       badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-600", icon: "☀️" },
  "Dinner":      { label: "Dinner",      badgeClass: "bg-primary/10 text-primary border-primary/30",                                                                       icon: "🌙" },
  "Late Dinner": { label: "Late Dinner", badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-600",  icon: "🌃" },
};

export default function Home() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const displayDate = format(new Date(), 'EEEE, MMMM do');
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const { data: meals, isLoading: mealsLoading } = useGetMeals({ date: today }, { 
    query: { queryKey: getGetMealsQueryKey({ date: today }) } 
  });

  // Fetch all meals (no date filter) for history
  const { data: allMeals, isLoading: historyLoading } = useGetMeals({}, {
    query: { queryKey: getGetMealsQueryKey({}) }
  });
  
  const { data: topMeals, isLoading: topMealsLoading } = useGetTopMeals(undefined, {
    query: { queryKey: getGetTopMealsQueryKey() }
  });

  const { data: ratingSummary, isLoading: summaryLoading } = useGetRatingsSummary(undefined, {
    query: { queryKey: getGetRatingsSummaryQueryKey() }
  });

  // Sort top meals by ratingCount descending
  const sortedTopMeals = topMeals ? [...topMeals].sort((a, b) => b.ratingCount - a.ratingCount) : [];

  // Only one convener is active at a time — pick the first convener from today's meals
  type MealType = NonNullable<typeof meals>[number];
  let todayConvenerName = "";
  let todayMeals: MealType[] = [];
  if (meals && meals.length > 0) {
    todayConvenerName = meals[0].convenerName;
    todayMeals = meals
      .filter(m => m.convenerId === meals[0].convenerId)
      .sort((a, b) => MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType));
  }

  // Group past meals by convener → days (newest first), current on-duty convener first
  type AllMealType = NonNullable<typeof allMeals>[number];
  type DayEntry = { date: string; meals: AllMealType[] };
  type ConvenerHistory = { convenerId: number; convenerName: string; days: DayEntry[] };
  const convenerHistoryGroups: ConvenerHistory[] = [];
  const todayConvenerId = meals && meals.length > 0 ? meals[0].convenerId : null;

  if (allMeals) {
    // Build a map: convenerId → { name, dateMap }
    const cMap = new Map<number, { name: string; dateMap: Map<string, AllMealType[]> }>();
    for (const m of allMeals) {
      if (m.date === today) continue;
      if (!cMap.has(m.convenerId)) cMap.set(m.convenerId, { name: m.convenerName, dateMap: new Map() });
      const entry = cMap.get(m.convenerId)!;
      if (!entry.dateMap.has(m.date)) entry.dateMap.set(m.date, []);
      entry.dateMap.get(m.date)!.push(m);
    }
    for (const [convenerId, { name, dateMap }] of cMap) {
      const days: DayEntry[] = [...dateMap.keys()]
        .sort((a, b) => b.localeCompare(a))
        .map(date => ({
          date,
          meals: dateMap.get(date)!.sort((a, b) => MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType))
        }));
      convenerHistoryGroups.push({ convenerId, convenerName: name, days });
    }
    // Current on-duty convener first, then others newest-first by their latest date
    convenerHistoryGroups.sort((a, b) => {
      if (a.convenerId === todayConvenerId) return -1;
      if (b.convenerId === todayConvenerId) return 1;
      return (b.days[0]?.date ?? "").localeCompare(a.days[0]?.date ?? "");
    });
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Today's Menu</h1>
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <Calendar className="w-4 h-4" /> {displayDate}
            </p>
          </div>
          <Link href="/rate">
            <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-md hover:shadow-lg transition-all">
              <Star className="w-4 h-4 mr-2" /> Rate Today's Food
            </Button>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {mealsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
              </div>
            ) : todayMeals.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="overflow-hidden border-2 border-primary/25 shadow-md">
                  {/* Convener header banner */}
                  <div className="flex items-center gap-3 px-5 py-4 bg-primary/5 border-b border-primary/15">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <ChefHat className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-bold text-base leading-tight">{todayConvenerName}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Today's On-Duty Convener</p>
                    </div>
                    <Badge className="ml-auto text-xs bg-primary/90 text-primary-foreground">
                      On Duty
                    </Badge>
                  </div>

                  {/* Meals list — one row per meal session */}
                  <CardContent className="p-0 divide-y divide-border/40">
                    {todayMeals.map((meal, i) => {
                      const cfg = mealConfig[meal.mealType] ?? mealConfig["Dinner"];
                      return (
                        <motion.div
                          key={meal.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="flex items-start gap-4 px-5 py-4 hover:bg-muted/25 transition-colors"
                        >
                          <span className="text-xl shrink-0 mt-0.5">{cfg.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className={`text-xs font-semibold ${cfg.badgeClass}`}>
                                {cfg.label}
                              </Badge>
                            </div>
                            <p className="font-semibold text-base leading-snug">{meal.items}</p>
                            {meal.description && (
                              <p className="text-muted-foreground text-sm mt-0.5">{meal.description}</p>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card className="bg-muted/30 border-dashed">
                <CardContent className="p-12 text-center">
                  <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UtensilsCrossed className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No meals posted yet</h3>
                  <p className="text-muted-foreground">The conveners haven't updated today's menu.</p>
                </CardContent>
              </Card>
            )}

            {/* Previous Days History — grouped by convener, only shown when records exist */}
            {(historyLoading || convenerHistoryGroups.length > 0) && (
            <div className="pt-4">
              <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-muted-foreground" />
                Previous Days
              </h2>
              {historyLoading ? (
                <div className="space-y-4">
                  {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
                </div>
              ) : (
                <div className="space-y-5">
                  {convenerHistoryGroups.map((group, gIdx) => {
                    const isCurrentConvener = group.convenerId === todayConvenerId;
                    return (
                      <motion.div
                        key={group.convenerId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: gIdx * 0.08 }}
                        className={`border-2 rounded-xl overflow-hidden ${isCurrentConvener ? 'border-primary/25' : 'border-border/50'}`}
                      >
                        {/* Convener group header */}
                        <div className={`flex items-center gap-3 px-4 py-3 border-b ${isCurrentConvener ? 'bg-primary/5 border-primary/15' : 'bg-muted/30 border-border/40'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isCurrentConvener ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                            <ChefHat className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm leading-none">{group.convenerName}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {group.days.length} day{group.days.length !== 1 ? 's' : ''} on record
                            </p>
                          </div>
                          {isCurrentConvener && (
                            <Badge className="text-xs bg-primary/90 text-primary-foreground shrink-0">Current</Badge>
                          )}
                        </div>

                        {/* Days list inside this convener group */}
                        <div className="divide-y divide-border/30">
                          {group.days.map((day) => {
                            const isOpen = expandedDay === `${group.convenerId}-${day.date}`;
                            return (
                              <div key={day.date}>
                                <button
                                  onClick={() => setExpandedDay(isOpen ? null : `${group.convenerId}-${day.date}`)}
                                  className="w-full flex items-center justify-between px-4 py-3 bg-card hover:bg-muted/20 transition-colors text-left"
                                >
                                  <div className="flex items-center gap-3">
                                    <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                    <span className="font-medium text-sm">
                                      {format(new Date(day.date), 'EEEE, MMMM d, yyyy')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-xs text-muted-foreground">{day.meals.length} meal{day.meals.length !== 1 ? 's' : ''}</span>
                                    {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                                  </div>
                                </button>

                                <AnimatePresence initial={false}>
                                  {isOpen && (
                                    <motion.div
                                      key="content"
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.18 }}
                                      className="overflow-hidden"
                                    >
                                      <div className="divide-y divide-border/30 bg-muted/10">
                                        {day.meals.map((meal) => {
                                          const cfg = mealConfig[meal.mealType] ?? mealConfig["Dinner"];
                                          return (
                                            <div key={meal.id} className="flex items-start gap-3 px-5 py-3">
                                              <span className="text-base shrink-0">{cfg.icon}</span>
                                              <div className="flex-1 min-w-0">
                                                <Badge variant="outline" className={`text-xs font-semibold mb-0.5 ${cfg.badgeClass}`}>
                                                  {cfg.label}
                                                </Badge>
                                                <p className="font-medium text-sm leading-snug">{meal.items}</p>
                                                {meal.description && (
                                                  <p className="text-muted-foreground text-xs mt-0.5">{meal.description}</p>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
            )}

            <div className="pt-8">
              <h2 className="text-2xl font-bold tracking-tight mb-6 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-secondary" /> 
                Top Rated Meals
              </h2>
              {topMealsLoading ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
                </div>
              ) : sortedTopMeals && sortedTopMeals.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {sortedTopMeals.slice(0, 4).map((meal, i) => (
                    <motion.div
                      key={meal.mealId}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Card className="h-full bg-gradient-to-br from-card to-accent/20 border-accent/30 relative overflow-hidden">
                        {i === 0 && (
                          <div className="absolute top-0 right-0 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                            #1 Most Rated
                          </div>
                        )}
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base leading-tight">{meal.mealItems}</CardTitle>
                          <CardDescription className="text-xs">{format(new Date(meal.date), 'MMM d, yyyy')} - {meal.mealType}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex flex-col">
                              <span className="text-2xl font-bold text-primary flex items-center gap-1">
                                {meal.averageScore.toFixed(1)} <Star className="w-5 h-5 fill-secondary text-secondary" />
                              </span>
                              <span className="text-xs text-muted-foreground">{meal.ratingCount} ratings</span>
                            </div>
                            <div className="w-px h-8 bg-border" />
                            <div className="text-sm">
                              <p className="font-medium">{meal.convenerName}</p>
                              <p className="text-muted-foreground text-xs">JUSL Boys Hostel</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No meal ratings yet.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-primary/20 shadow-lg">
              <CardHeader className="bg-primary/5 border-b border-primary/10">
                <CardTitle className="text-lg">Convener Standings</CardTitle>
                <CardDescription>Overall performance across all meals</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {summaryLoading ? (
                  <div className="p-4 space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : ratingSummary && ratingSummary.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {ratingSummary.sort((a, b) => b.averageScore - a.averageScore).map((summary, idx) => (
                      <li key={summary.convenerId} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'}`}>
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{summary.convenerName}</p>
                            <p className="text-xs text-muted-foreground">{summary.totalRatings} ratings</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold flex items-center gap-1 text-sm">
                            {summary.averageScore.toFixed(1)} <Star className="w-3 h-3 fill-primary text-primary" />
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    Not enough data yet.
                  </div>
                )}
                
                <div className="p-4 bg-muted/30 border-t border-border mt-auto">
                  <Link href="/notifications">
                    <Button variant="outline" className="w-full justify-between">
                      View Notice Board <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
