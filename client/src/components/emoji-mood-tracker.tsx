import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface MoodTrackerProps {
  selectedMood: string;
  moodIntensity: number;
  onMoodChange: (mood: string) => void;
  onIntensityChange: (intensity: number) => void;
}

export function EmojiMoodTracker({ 
  selectedMood, 
  moodIntensity, 
  onMoodChange, 
  onIntensityChange 
}: MoodTrackerProps) {
  const moods = [
    { emoji: "😢", label: "Sad", color: "text-blue-500" },
    { emoji: "😤", label: "Angry", color: "text-red-500" },
    { emoji: "😰", label: "Anxious", color: "text-yellow-500" },
    { emoji: "😔", label: "Lonely", color: "text-purple-500" },
    { emoji: "😌", label: "Peaceful", color: "text-green-500" },
    { emoji: "🤗", label: "Hopeful", color: "text-orange-500" },
    { emoji: "💚", label: "Grateful", color: "text-emerald-500" },
    { emoji: "😊", label: "Content", color: "text-pink-500" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-3 block">
          How are you feeling today?
        </label>
        <div className="grid grid-cols-4 gap-3">
          {moods.map((mood) => (
            <Button
              key={mood.label}
              type="button"
              variant={selectedMood === mood.label ? "default" : "outline"}
              className="flex flex-col items-center gap-1 p-3 h-auto"
              onClick={() => onMoodChange(mood.label)}
            >
              <span className="text-2xl">{mood.emoji}</span>
              <span className="text-xs">{mood.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {selectedMood && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            Intensity (1-10): {moodIntensity}
          </label>
          <Slider
            value={[moodIntensity]}
            onValueChange={(value) => onIntensityChange(value[0])}
            min={1}
            max={10}
            step={1}
            className="w-full"
          />
        </div>
      )}
    </div>
  );
}