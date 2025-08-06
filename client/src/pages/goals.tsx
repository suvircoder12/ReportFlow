import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Target, Calendar, CheckCircle2, Circle, Trash2, Edit } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { HealingGoal } from "@shared/schema";
import { format, addDays } from "date-fns";

const goalTypes = [
  { value: "daily", label: "Daily Goal", emoji: "🌅" },
  { value: "weekly", label: "Weekly Goal", emoji: "📅" },
  { value: "milestone", label: "Milestone Goal", emoji: "🎯" },
];

export default function GoalsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const { data: goals, isLoading: goalsLoading } = useQuery<HealingGoal[]>({
    queryKey: ["/api/goals"],
    enabled: !!user,
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/goals", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setIsCreatingGoal(false);
      toast({ title: "Goal created", description: "Your healing goal has been set." });
    },
  });

  const completeGoalMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("PUT", `/api/goals/${id}/complete`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({ title: "Goal completed!", description: "Great work on reaching this goal." });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/goals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({ title: "Goal deleted", description: "Your goal has been removed." });
    },
  });

  const [goalForm, setGoalForm] = useState({
    title: "",
    description: "",
    goalType: "daily" as "daily" | "weekly" | "milestone",
    targetDate: "",
  });

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    
    let targetDate = null;
    if (goalForm.goalType === "daily") {
      targetDate = addDays(new Date(), 1);
    } else if (goalForm.goalType === "weekly") {
      targetDate = addDays(new Date(), 7);
    } else if (goalForm.targetDate) {
      targetDate = new Date(goalForm.targetDate);
    }

    createGoalMutation.mutate({
      ...goalForm,
      targetDate,
    });
  };

  const getGoalsByType = (type: string) => {
    return goals?.filter(goal => goal.goalType === type) || [];
  };

  const getCompletionRate = (type: string) => {
    const typeGoals = getGoalsByType(type);
    if (typeGoals.length === 0) return 0;
    const completed = typeGoals.filter(goal => goal.isCompleted).length;
    return Math.round((completed / typeGoals.length) * 100);
  };

  if (goalsLoading) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading goals...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Healing Goals 🎯</h1>
          <p className="text-muted-foreground">Set and track meaningful goals for your healing journey</p>
        </div>
        <Dialog open={isCreatingGoal} onOpenChange={setIsCreatingGoal}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a Healing Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <Label htmlFor="title">Goal Title</Label>
                <Input
                  id="title"
                  value={goalForm.title}
                  onChange={(e) => setGoalForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="What would you like to accomplish?"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={goalForm.description}
                  onChange={(e) => setGoalForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your goal in more detail..."
                  rows={3}
                />
              </div>
              
              <div>
                <Label>Goal Type</Label>
                <div className="grid grid-cols-1 gap-2 mt-2">
                  {goalTypes.map((type) => (
                    <label
                      key={type.value}
                      className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        goalForm.goalType === type.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-secondary/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="goalType"
                        value={type.value}
                        checked={goalForm.goalType === type.value}
                        onChange={(e) => setGoalForm(prev => ({ ...prev, goalType: e.target.value as any }))}
                        className="sr-only"
                      />
                      <span className="text-xl">{type.emoji}</span>
                      <div>
                        <div className="font-medium">{type.label}</div>
                        <div className="text-sm text-muted-foreground">
                          {type.value === 'daily' && 'Complete by tomorrow'}
                          {type.value === 'weekly' && 'Complete within a week'}
                          {type.value === 'milestone' && 'Long-term achievement'}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              
              {goalForm.goalType === 'milestone' && (
                <div>
                  <Label htmlFor="targetDate">Target Date</Label>
                  <Input
                    id="targetDate"
                    type="date"
                    value={goalForm.targetDate}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, targetDate: e.target.value }))}
                    min={format(new Date(), 'yyyy-MM-dd')}
                  />
                </div>
              )}
              
              <Button type="submit" className="w-full" disabled={createGoalMutation.isPending}>
                {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Progress Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        {goalTypes.map((type) => {
          const goals = getGoalsByType(type.value);
          const completionRate = getCompletionRate(type.value);
          
          return (
            <Card key={type.value}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{type.emoji}</span>
                    <div>
                      <p className="font-medium">{type.label}s</p>
                      <p className="text-sm text-muted-foreground">
                        {goals.filter(g => g.isCompleted).length}/{goals.length} completed
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{completionRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Goals by Category */}
      <div className="space-y-8">
        {goalTypes.map((type) => {
          const typeGoals = getGoalsByType(type.value);
          
          return (
            <div key={type.value}>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="text-2xl">{type.emoji}</span>
                {type.label}s
              </h2>
              
              {typeGoals.length ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {typeGoals.map((goal) => (
                    <Card key={goal.id} className={`${goal.isCompleted ? 'border-green-200 bg-green-50/50' : ''}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <button
                              onClick={() => !goal.isCompleted && completeGoalMutation.mutate(goal.id)}
                              disabled={goal.isCompleted || completeGoalMutation.isPending}
                            >
                              {goal.isCompleted ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <Circle className="h-5 w-5 text-muted-foreground hover:text-primary" />
                              )}
                            </button>
                            <span className={goal.isCompleted ? 'line-through text-muted-foreground' : ''}>
                              {goal.title}
                            </span>
                          </CardTitle>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteGoalMutation.mutate(goal.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        {goal.isCompleted && (
                          <Badge variant="secondary" className="w-fit">
                            ✅ Completed {format(new Date(goal.completedAt!), 'MMM d')}
                          </Badge>
                        )}
                      </CardHeader>
                      <CardContent>
                        {goal.description && (
                          <p className="text-sm text-muted-foreground mb-3">{goal.description}</p>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Created {format(new Date(goal.createdAt), 'MMM d')}</span>
                          {goal.targetDate && !goal.isCompleted && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Due {format(new Date(goal.targetDate), 'MMM d')}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No {type.label.toLowerCase()}s yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Create your first {type.label.toLowerCase()} to start your healing journey
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}