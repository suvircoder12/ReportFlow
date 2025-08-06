import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Calendar } from "@/components/ui/calendar";
import { Heart, Moon, Zap, Brain, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { DailyCheckIn } from "@shared/schema";
import { format } from "date-fns";

const moodEmojis = [
  { emoji: "😢", label: "Very Sad", value: "😢" },
  { emoji: "😔", label: "Sad", value: "😔" },
  { emoji: "😐", label: "Neutral", value: "😐" },
  { emoji: "🙂", label: "Good", value: "🙂" },
  { emoji: "😊", label: "Great", value: "😊" },
];

export default function DailyCheckInPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [checkInForm, setCheckInForm] = useState({
    mood: "😐",
    energy: [5],
    griefIntensity: [5],
    sleepQuality: [5],
    notes: "",
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const isToday = selectedDateStr === today;

  const { data: checkIns, isLoading: checkInsLoading } = useQuery<DailyCheckIn[]>({
    queryKey: ["/api/check-ins"],
    enabled: !!user,
  });

  const { data: todayCheckIn } = useQuery<DailyCheckIn>({
    queryKey: ["/api/check-ins", selectedDateStr],
    enabled: !!user,
  });

  const createCheckInMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/check-ins", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/check-ins"] });
      toast({ title: "Check-in saved", description: "Your daily check-in has been recorded." });
    },
  });

  const updateCheckInMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PUT", `/api/check-ins/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/check-ins"] });
      toast({ title: "Check-in updated", description: "Your check-in has been updated." });
    },
  });

  useEffect(() => {
    if (todayCheckIn) {
      setCheckInForm({
        mood: todayCheckIn.mood,
        energy: [todayCheckIn.energy],
        griefIntensity: [todayCheckIn.grief_intensity],
        sleepQuality: [todayCheckIn.sleep_quality],
        notes: todayCheckIn.notes || "",
      });
    }
  }, [todayCheckIn]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      date: selectedDate,
      mood: checkInForm.mood,
      energy: checkInForm.energy[0],
      grief_intensity: checkInForm.griefIntensity[0],
      sleep_quality: checkInForm.sleepQuality[0],
      notes: checkInForm.notes.trim() || null,
    };

    if (todayCheckIn) {
      updateCheckInMutation.mutate({ id: todayCheckIn.id, data });
    } else {
      createCheckInMutation.mutate(data);
    }
  };

  const getWeeklyTrend = () => {
    if (!checkIns?.length) return null;
    const recent = checkIns.slice(0, 7);
    if (recent.length < 2) return null;
    
    const avgEnergy = recent.reduce((sum, c) => sum + c.energy, 0) / recent.length;
    const previousAvg = checkIns.slice(7, 14).reduce((sum, c) => sum + c.energy, 0) / Math.min(checkIns.slice(7, 14).length, 7);
    
    if (avgEnergy > previousAvg + 0.5) return 'improving';
    if (avgEnergy < previousAvg - 0.5) return 'declining';
    return 'stable';
  };

  const weeklyTrend = getWeeklyTrend();

  if (checkInsLoading) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading check-ins...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Daily Check-In 📝</h1>
        <p className="text-muted-foreground">How are you feeling today?</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Check-in Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500" />
                {isToday ? "Today's Check-In" : `Check-In for ${format(selectedDate, 'MMM d, yyyy')}`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Mood Selection */}
                <div>
                  <Label className="text-base font-medium mb-3 block">How is your mood today?</Label>
                  <div className="flex gap-2 justify-center">
                    {moodEmojis.map((mood) => (
                      <button
                        key={mood.value}
                        type="button"
                        onClick={() => setCheckInForm(prev => ({ ...prev, mood: mood.value }))}
                        className={`p-3 rounded-lg text-2xl transition-colors ${
                          checkInForm.mood === mood.value
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary hover:bg-secondary/80'
                        }`}
                        title={mood.label}
                      >
                        {mood.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Energy Level */}
                <div>
                  <Label className="text-base font-medium mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Energy Level: {checkInForm.energy[0]}/10
                  </Label>
                  <Slider
                    value={checkInForm.energy}
                    onValueChange={(value) => setCheckInForm(prev => ({ ...prev, energy: value }))}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Very Low</span>
                    <span>High Energy</span>
                  </div>
                </div>

                {/* Grief Intensity */}
                <div>
                  <Label className="text-base font-medium mb-3 flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    Grief Intensity: {checkInForm.griefIntensity[0]}/10
                  </Label>
                  <Slider
                    value={checkInForm.griefIntensity}
                    onValueChange={(value) => setCheckInForm(prev => ({ ...prev, griefIntensity: value }))}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Gentle</span>
                    <span>Overwhelming</span>
                  </div>
                </div>

                {/* Sleep Quality */}
                <div>
                  <Label className="text-base font-medium mb-3 flex items-center gap-2">
                    <Moon className="h-4 w-4" />
                    Sleep Quality: {checkInForm.sleepQuality[0]}/10
                  </Label>
                  <Slider
                    value={checkInForm.sleepQuality}
                    onValueChange={(value) => setCheckInForm(prev => ({ ...prev, sleepQuality: value }))}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Poor</span>
                    <span>Excellent</span>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <Label htmlFor="notes" className="text-base font-medium">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={checkInForm.notes}
                    onChange={(e) => setCheckInForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Anything specific you'd like to note about today..."
                    rows={3}
                    className="mt-2"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createCheckInMutation.isPending || updateCheckInMutation.isPending}
                >
                  {(createCheckInMutation.isPending || updateCheckInMutation.isPending)
                    ? "Saving..."
                    : todayCheckIn ? "Update Check-In" : "Save Check-In"
                  }
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Calendar and Insights */}
        <div className="space-y-6">
          {/* Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Select Date</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
                disabled={(date) => date > new Date()}
              />
            </CardContent>
          </Card>

          {/* Weekly Trend */}
          {weeklyTrend && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  {weeklyTrend === 'improving' && <TrendingUp className="h-4 w-4 text-green-500" />}
                  {weeklyTrend === 'declining' && <TrendingDown className="h-4 w-4 text-red-500" />}
                  {weeklyTrend === 'stable' && <Minus className="h-4 w-4 text-blue-500" />}
                  Weekly Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className={`text-2xl mb-2 ${
                    weeklyTrend === 'improving' ? 'text-green-500' :
                    weeklyTrend === 'declining' ? 'text-red-500' : 'text-blue-500'
                  }`}>
                    {weeklyTrend === 'improving' && '📈'}
                    {weeklyTrend === 'declining' && '📉'}
                    {weeklyTrend === 'stable' && '➡️'}
                  </div>
                  <p className="text-sm text-muted-foreground capitalize">
                    Your energy is {weeklyTrend} this week
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Check-ins */}
          {checkIns?.length && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recent Check-Ins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {checkIns.slice(0, 7).map((checkIn) => (
                    <div key={checkIn.id} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {format(new Date(checkIn.date), 'MMM d')}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{checkIn.mood}</span>
                        <span className="text-xs text-muted-foreground">
                          E:{checkIn.energy} G:{checkIn.grief_intensity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}