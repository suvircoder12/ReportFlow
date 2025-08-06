import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Play, Pause, RotateCcw, Star, Clock, Waves } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MindfulnessExercise, MindfulnessSession } from "@shared/schema";

export default function MindfulnessPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedExercise, setSelectedExercise] = useState<MindfulnessExercise | null>(null);
  const [isExercising, setIsExercising] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionRating, setSessionRating] = useState(0);
  const [showRating, setShowRating] = useState(false);

  const { data: exercises, isLoading: exercisesLoading } = useQuery<MindfulnessExercise[]>({
    queryKey: ["/api/mindfulness/exercises"],
    enabled: !!user,
  });

  const { data: sessions } = useQuery<MindfulnessSession[]>({
    queryKey: ["/api/mindfulness/sessions"],
    enabled: !!user,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/mindfulness/sessions", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mindfulness/sessions"] });
      toast({ title: "Session recorded", description: "Your mindfulness session has been saved." });
    },
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isExercising && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsExercising(false);
            setShowRating(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isExercising, isPaused, timeRemaining]);

  const startExercise = (exercise: MindfulnessExercise) => {
    setSelectedExercise(exercise);
    setTimeRemaining(exercise.duration * 60);
    setIsExercising(true);
    setIsPaused(false);
  };

  const pauseExercise = () => {
    setIsPaused(!isPaused);
  };

  const resetExercise = () => {
    setIsExercising(false);
    setIsPaused(false);
    if (selectedExercise) {
      setTimeRemaining(selectedExercise.duration * 60);
    }
  };

  const completeSession = () => {
    if (!selectedExercise) return;
    
    const actualDuration = selectedExercise.duration - Math.floor(timeRemaining / 60);
    createSessionMutation.mutate({
      exerciseId: selectedExercise.id,
      duration: actualDuration,
      rating: sessionRating,
    });
    
    setShowRating(false);
    setSelectedExercise(null);
    setSessionRating(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!selectedExercise) return 0;
    const totalSeconds = selectedExercise.duration * 60;
    return ((totalSeconds - timeRemaining) / totalSeconds) * 100;
  };

  const getTotalSessionTime = () => {
    return sessions?.reduce((total, session) => total + session.duration, 0) || 0;
  };

  if (exercisesLoading) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading exercises...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Mindfulness & Breathing 🧘‍♀️</h1>
        <p className="text-muted-foreground">Find peace and calm through guided exercises</p>
      </div>

      {/* Stats */}
      {sessions?.length && (
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-blue-500" />
                <div className="ml-2">
                  <p className="text-sm font-medium text-muted-foreground">Total Time</p>
                  <p className="text-2xl font-bold">{getTotalSessionTime()} min</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Waves className="h-4 w-4 text-green-500" />
                <div className="ml-2">
                  <p className="text-sm font-medium text-muted-foreground">Sessions</p>
                  <p className="text-2xl font-bold">{sessions.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Star className="h-4 w-4 text-yellow-500" />
                <div className="ml-2">
                  <p className="text-sm font-medium text-muted-foreground">Avg Rating</p>
                  <p className="text-2xl font-bold">
                    {sessions.filter(s => s.rating).length 
                      ? (sessions.reduce((sum, s) => sum + (s.rating || 0), 0) / sessions.filter(s => s.rating).length).toFixed(1)
                      : 'N/A'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Active Exercise */}
      {selectedExercise && isExercising && (
        <Card className="border-2 border-primary">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              {selectedExercise.emoji}
              {selectedExercise.title}
            </CardTitle>
            <p className="text-muted-foreground">{selectedExercise.description}</p>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="text-6xl font-mono font-bold text-primary">
              {formatTime(timeRemaining)}
            </div>
            
            <Progress value={getProgressPercentage()} className="w-full max-w-md mx-auto" />
            
            <div className="flex justify-center gap-4">
              <Button
                size="lg"
                variant="outline"
                onClick={pauseExercise}
                disabled={timeRemaining === 0}
              >
                {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </Button>
              <Button size="lg" variant="outline" onClick={resetExercise}>
                <RotateCcw className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="max-w-md mx-auto p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm text-muted-foreground whitespace-pre-line">
                {selectedExercise.instructions}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exercise List */}
      {!isExercising && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {exercises?.map((exercise) => (
            <Card key={exercise.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="text-2xl">{exercise.emoji}</span>
                    {exercise.title}
                  </span>
                  <Badge variant="outline">{exercise.duration} min</Badge>
                </CardTitle>
                <p className="text-muted-foreground text-sm">{exercise.description}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Badge className="capitalize">{exercise.exerciseType}</Badge>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {exercise.instructions}
                  </p>
                  <Button 
                    onClick={() => startExercise(exercise)}
                    className="w-full"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Exercise
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No exercises */}
      {!exercises?.length && !exercisesLoading && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-4xl mb-4">🧘‍♀️</div>
            <h3 className="text-lg font-semibold mb-2">No exercises available</h3>
            <p className="text-muted-foreground">
              Mindfulness exercises will be available soon
            </p>
          </CardContent>
        </Card>
      )}

      {/* Rating Dialog */}
      <Dialog open={showRating} onOpenChange={setShowRating}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>How was your session?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-muted-foreground text-center">
              Rate how helpful this exercise was for you
            </p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setSessionRating(rating)}
                  className={`text-2xl transition-colors ${
                    sessionRating >= rating ? 'text-yellow-500' : 'text-gray-300'
                  }`}
                >
                  ⭐
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowRating(false)} className="flex-1">
                Skip
              </Button>
              <Button onClick={completeSession} disabled={sessionRating === 0} className="flex-1">
                Complete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}