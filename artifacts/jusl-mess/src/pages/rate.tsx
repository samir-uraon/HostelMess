import { Layout } from "@/components/layout";
import { format } from "date-fns";
import { useGetMeals, getGetMealsQueryKey, useCreateRating } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

export default function Rate() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: meals, isLoading } = useGetMeals({ date: today }, { 
    query: { queryKey: getGetMealsQueryKey({ date: today }) } 
  });
  
  const [selectedMeal, setSelectedMeal] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [hoverScore, setHoverScore] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [raterName, setRaterName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createRating = useCreateRating();

  const handleSubmit = () => {
    if (!selectedMeal || score === 0) return;

    createRating.mutate({
      data: {
        mealId: selectedMeal,
        score,
        comment: comment.trim() || undefined,
        raterName: raterName.trim() || undefined
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Rating Submitted",
          description: "Thank you for your feedback!",
        });
        setIsDialogOpen(false);
        setScore(0);
        setComment("");
        setRaterName("");
        // Invalidate relevant queries if needed
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to submit rating. Please try again.",
        });
      }
    });
  };

  const openRatingDialog = (mealId: number) => {
    setSelectedMeal(mealId);
    setScore(0);
    setComment("");
    setRaterName("");
    setIsDialogOpen(true);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold tracking-tight mb-3">Rate Today's Meals</h1>
          <p className="text-muted-foreground text-lg">
            Your feedback helps our conveners improve the food quality. Honest ratings make a better mess for everyone.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}
          </div>
        ) : meals && meals.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {meals.map((meal, i) => (
              <motion.div
                key={meal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full flex flex-col hover:border-primary/50 transition-colors bg-card">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary" className="mb-2">{meal.mealType}</Badge>
                      <span className="text-xs text-muted-foreground font-medium">By {meal.convenerName}</span>
                    </div>
                    <CardTitle className="text-xl">{meal.items}</CardTitle>
                    {meal.description && (
                      <CardDescription>{meal.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardFooter className="mt-auto pt-6">
                    <Button 
                      className="w-full gap-2" 
                      onClick={() => openRatingDialog(meal.id)}
                    >
                      <Star className="w-4 h-4" /> Rate this meal
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed border-border">
            <h3 className="text-xl font-semibold mb-2">No meals to rate today</h3>
            <p className="text-muted-foreground">The daily menu hasn't been updated yet. Check back later.</p>
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Submit Rating</DialogTitle>
              <DialogDescription>
                Rate the meal quality out of 5 stars.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="flex flex-col items-center justify-center gap-2">
                <Label className="text-base">Your Score</Label>
                <div className="flex gap-2" onMouseLeave={() => setHoverScore(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className="p-1 transition-transform hover:scale-110 focus:outline-none"
                      onMouseEnter={() => setHoverScore(star)}
                      onClick={() => setScore(star)}
                    >
                      <Star 
                        className={`w-8 h-8 ${
                          star <= (hoverScore || score) 
                            ? "fill-secondary text-secondary" 
                            : "text-muted-foreground/30"
                        }`} 
                      />
                    </button>
                  ))}
                </div>
                <p className="text-sm font-medium text-muted-foreground h-5">
                  {score > 0 ? `${score} out of 5 stars` : ""}
                </p>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="name">Name (Optional)</Label>
                <Input 
                  id="name" 
                  placeholder="Your name" 
                  value={raterName}
                  onChange={(e) => setRaterName(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="comment">Comment (Optional)</Label>
                <Textarea 
                  id="comment" 
                  placeholder="What did you like or dislike?" 
                  className="resize-none"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={score === 0 || createRating.isPending}>
                {createRating.isPending ? "Submitting..." : "Submit Feedback"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
