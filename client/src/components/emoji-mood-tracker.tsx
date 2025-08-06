import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { motion } from "framer-motion";

const moodEmojis = [
  { emoji: "😭", label: "Very Sad", value: 1 },
  { emoji: "😔", label: "Sad", value: 2 },
  { emoji: "😟", label: "Worried", value: 3 },
  { emoji: "😐", label: "Neutral", value: 4 },
  { emoji: "🙂", label: "Okay", value: 5 },
  { emoji: "😌", label: "Peaceful", value: 6 },
  { emoji: "😊", label: "Happy", value: 7 },
  { emoji: "✨", label: "Hopeful", value: 8 },
  { emoji: "🌟", label: "Bright", value: 9 },
  { emoji: "🌈", label: "Radiant", value: 10 },
];

interface EmojiMoodTrackerProps {
  selectedMood: string;
  onMoodChange: (mood: string) => void;
  intensity: number;
  onIntensityChange: (intensity: number) => void;
}

export default function EmojiMoodTracker({ 
  selectedMood, 
  onMoodChange, 
  intensity, 
  onIntensityChange 
}: EmojiMoodTrackerProps) {
  const [hoveredMood, setHoveredMood] = useState<string | null>(null);

  const handleIntensityChange = (values: number[]) => {
    onIntensityChange(values[0]);
    // Auto-select emoji based on intensity
    const matchingEmoji = moodEmojis.find(mood => mood.value === values[0]);
    if (matchingEmoji) {
      onMoodChange(matchingEmoji.emoji);
    }
  };

  const currentMoodData = moodEmojis.find(mood => mood.value === intensity) || moodEmojis[4];
  const hoveredMoodData = hoveredMood ? moodEmojis.find(mood => mood.emoji === hoveredMood) : null;
  const displayMood = hoveredMoodData || currentMoodData;

  return (
    <div className="space-y-6 p-4 glass-card rounded-xl">
      <div className="text-center">
        <Label className="text-lg font-semibold">How are you feeling right now?</Label>
        <p className="text-sm text-gray-600 mt-1">
          Select an emoji or use the slider to express your current mood 💙
        </p>
      </div>

      {/* Current Mood Display */}
      <motion.div 
        className="text-center"
        key={displayMood.emoji}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="text-8xl mb-3 emoji-glow">
          {displayMood.emoji}
        </div>
        <div className="text-xl font-semibold rainbow-text">
          {displayMood.label}
        </div>
        <div className="text-sm text-gray-500">
          Intensity: {intensity}/10
        </div>
      </motion.div>

      {/* Emoji Grid */}
      <div className="grid grid-cols-5 gap-3">
        {moodEmojis.map((mood) => (
          <motion.div
            key={mood.emoji}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onHoverStart={() => setHoveredMood(mood.emoji)}
            onHoverEnd={() => setHoveredMood(null)}
          >
            <Button
              type="button"
              variant="ghost"
              className={`h-16 w-16 text-3xl hover:bg-white/50 transition-all duration-200 ${
                selectedMood === mood.emoji 
                  ? 'bg-white/70 shadow-lg ring-2 ring-purple-300' 
                  : ''
              }`}
              onClick={() => {
                onMoodChange(mood.emoji);
                onIntensityChange(mood.value);
              }}
              title={`${mood.label} (${mood.value}/10)`}
            >
              {mood.emoji}
            </Button>
          </motion.div>
        ))}
      </div>

      {/* Intensity Slider */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">
          Fine-tune your mood intensity:
        </Label>
        <div className="px-3">
          <Slider
            value={[intensity]}
            onValueChange={handleIntensityChange}
            max={10}
            min={1}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Very Low 😔</span>
            <span>Moderate 😐</span>
            <span>Very High ✨</span>
          </div>
        </div>
      </div>

      {/* Color-coded mood bar */}
      <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
        <motion.div 
          className="h-full rainbow-gradient"
          initial={{ width: 0 }}
          animate={{ width: `${(intensity / 10) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium text-white drop-shadow-lg">
            {intensity}/10
          </span>
        </div>
      </div>

      {/* Encouragement message */}
      <motion.div 
        className="text-center p-3 bg-white/30 rounded-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-sm text-gray-600">
          {intensity <= 3 && "It's okay to feel this way. You're brave for expressing your emotions 💙"}
          {intensity > 3 && intensity <= 6 && "You're doing great. Every feeling is valid on your healing journey 🌿"}
          {intensity > 6 && "Beautiful! Your positive energy is shining through ✨🌈"}
        </p>
      </motion.div>
    </div>
  );
}
