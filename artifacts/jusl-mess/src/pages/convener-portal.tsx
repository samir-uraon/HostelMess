import { Layout } from "@/components/layout";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/auth";
import { useConvenerLogin, useCreateMeal, useGetMeals, getGetMealsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { ChefHat, LogOut, Plus, Utensils } from "lucide-react";

export default function ConvenerPortal() {
  const { convenerId, convenerToken, setConvenerAuth, clearConvenerAuth } = useAuthStore();
  
  // Login State
  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  
  // Meal Form State
  const [mealType, setMealType] = useState<string>("Breakfast");
  const [items, setItems] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const convenerLogin = useConvenerLogin();
  const createMeal = useCreateMeal();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId || !loginPass) return;

    convenerLogin.mutate({
      data: { convenerId: Number(loginId), password: loginPass }
    }, {
      onSuccess: (data) => {
        if (data.success && data.convener) {
          // API doesn't return an actual token yet, we mock it for local state
          setConvenerAuth(data.convener.id, "mock-token-abc");
          toast({ title: "Welcome back", description: `Logged in as ${data.convener.name}` });
        } else {
          toast({ variant: "destructive", title: "Login failed", description: data.message || "Invalid credentials" });
        }
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "An error occurred during login." });
      }
    });
  };

  const handleCreateMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convenerId || !items || !mealType || !date) return;

    createMeal.mutate({
      data: {
        convenerId,
        date,
        mealType,
        items,
        description: description || undefined
      }
    }, {
      onSuccess: () => {
        toast({ title: "Meal Posted", description: "The menu has been updated." });
        setItems("");
        setDescription("");
        queryClient.invalidateQueries({ queryKey: getGetMealsQueryKey({ date }) });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to post meal." });
      }
    });
  };

  if (!convenerToken) {
    return (
      <Layout className="flex items-center justify-center bg-muted/20">
        <div className="w-full max-w-md px-4 py-12">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 text-primary-foreground shadow-lg">
              <ChefHat className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Convener Portal</h1>
            <p className="text-muted-foreground mt-2">Sign in to manage your mess section</p>
          </div>

          <Card className="border-border/50 shadow-xl backdrop-blur-sm bg-card/95">
            <form onSubmit={handleLogin}>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="convenerId">Convener ID</Label>
                  <Input 
                    id="convenerId" 
                    type="number" 
                    placeholder="Enter your ID" 
                    value={loginId}
                    onChange={e => setLoginId(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={convenerLogin.isPending}>
                  {convenerLogin.isPending ? "Authenticating..." : "Sign In"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Menu</h1>
            <p className="text-muted-foreground">Post and update meals for your section</p>
          </div>
          <Button variant="outline" onClick={clearConvenerAuth} className="gap-2">
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <Card className="border-primary/20 shadow-md">
              <CardHeader className="bg-primary/5 border-b border-primary/10">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Post New Meal
                </CardTitle>
                <CardDescription>Add a new meal entry for the students</CardDescription>
              </CardHeader>
              <form onSubmit={handleCreateMeal}>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input 
                        type="date" 
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Meal Type</Label>
                      <Select value={mealType} onValueChange={setMealType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Breakfast">Breakfast</SelectItem>
                          <SelectItem value="Lunch">Lunch (Optional)</SelectItem>
                          <SelectItem value="Dinner">Dinner</SelectItem>
                          <SelectItem value="Late Dinner">Late Dinner (2nd Session)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Items List (comma separated)</Label>
                    <Input 
                      placeholder="e.g. Rice, Dal, Chicken Curry, Salad" 
                      value={items}
                      onChange={e => setItems(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Additional Description (Optional)</Label>
                    <Textarea 
                      placeholder="Any special notes about the meal..." 
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      className="resize-none"
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/20 border-t border-border mt-4 py-4">
                  <Button type="submit" className="ml-auto gap-2" disabled={createMeal.isPending}>
                    <Utensils className="w-4 h-4" />
                    {createMeal.isPending ? "Posting..." : "Publish Meal"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
          
          <div className="md:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-3">
                <p>• <strong>Breakfast</strong> — Morning meal (post before 9 AM).</p>
                <p>• <strong>Lunch</strong> — Midday meal (optional, not always served).</p>
                <p>• <strong>Dinner</strong> — Main evening meal (post before 4 PM).</p>
                <p>• <strong>Late Dinner</strong> — 2nd dinner session if applicable.</p>
                <p>• Be specific with item names to help students know exactly what's served.</p>
                <p>• Your meals will be rated by students. High ratings improve your standing!</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
