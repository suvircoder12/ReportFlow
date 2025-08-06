import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { EmojiMoodTracker } from "@/components/emoji-mood-tracker";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { JournalEntry, InsertJournalEntry } from "@shared/schema";

export default function Journal() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isWriting, setIsWriting] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState("😐");
  const [moodIntensity, setMoodIntensity] = useState(5);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: entries, isLoading: entriesLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
    retry: false,
  });

  const createEntryMutation = useMutation({
    mutationFn: async (entryData: InsertJournalEntry) => {
      await apiRequest("POST", "/api/journal", entryData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      toast({
        title: "Entry Saved ✨",
        description: "Your thoughts have been safely recorded in your healing journey 💙",
      });
      setIsWriting(false);
      setTitle("");
      setContent("");
      setSelectedMood("😐");
      setMoodIntensity(5);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save your journal entry. Please try again 🙏",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      toast({
        title: "Please complete your entry",
        description: "Both title and content are needed for your journal entry 📝",
        variant: "destructive",
      });
      return;
    }

    createEntryMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      mood: selectedMood,
      moodIntensity,
      isPrivate: true,
    });
  };

  if (isLoading || entriesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="rainbow-shimmer w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="rainbow-text font-semibold">Loading your journal... 📖✨</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-6xl font-bold rainbow-text mb-4">
            Your Healing Journal 📖
          </h1>
          <p className="text-xl text-gray-600">
            Express your feelings, track your moods, and celebrate your progress ✨💙
          </p>
        </motion.div>

        {/* Writing Interface */}
        {isWriting ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">✍️</span>
                  New Journal Entry
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="title">Entry Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="How are you feeling today? 🌅"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Current Mood</Label>
                    <EmojiMoodTracker
                      selectedMood={selectedMood}
                      onMoodChange={setSelectedMood}
                      intensity={moodIntensity}
                      onIntensityChange={setMoodIntensity}
                    />
                  </div>

                  <div>
                    <Label htmlFor="content">Your Thoughts</Label>
                    <Textarea
                      id="content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Share what's on your mind... Remember, this is a safe space for your feelings 💙"
                      className="mt-1 min-h-[200px]"
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button 
                      type="submit" 
                      className="rainbow-gradient text-white flex-1"
                      disabled={createEntryMutation.isPending}
                    >
                      {createEntryMutation.isPending ? "Saving... 💾" : "Save Entry ✨"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsWriting(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Button 
              onClick={() => setIsWriting(true)}
              size="lg"
              className="rainbow-gradient text-white text-lg px-8 py-4"
            >
              <span className="mr-2">✍️</span>
              Write New Entry
            </Button>
          </motion.div>
        )}

        {/* Journal Entries */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {entries && entries.length > 0 ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-center rainbow-text mb-6">
                Your Journey So Far 🌈
              </h2>
              {entries.map((entry) => (
                <Card key={entry.id} className="glass-card border-0 hover:scale-[1.02] transition-transform duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-3">
                        <span className="text-3xl emoji-bounce">{entry.mood}</span>
                        <div>
                          <h3 className="text-xl">{entry.title}</h3>
                          <p className="text-sm text-gray-500 font-normal">
                            {new Date(entry.createdAt!).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </CardTitle>
                      <div className="text-center">
                        <div className="text-sm text-gray-500">Intensity</div>
                        <div className="rainbow-text font-bold text-lg">{entry.moodIntensity}/10</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {entry.content}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="glass-card border-0">
              <CardContent className="text-center py-12">
                <span className="text-6xl block mb-4">📝</span>
                <h3 className="text-2xl font-bold rainbow-text mb-4">
                  Start Your Healing Story
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Your journal is waiting for your first entry. This is a safe space to express your thoughts and track your emotional journey 💙✨
                </p>
                <Button 
                  onClick={() => setIsWriting(true)}
                  className="rainbow-gradient text-white"
                  size="lg"
                >
                  Write Your First Entry 🌅
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
