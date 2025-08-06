import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { SereneProgress } from "@/components/rainbow-progress";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Link } from "wouter";
import type { ProgressReport, JournalEntry, TimelineMilestone } from "@shared/schema";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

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

  const { data: recentEntries } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
    retry: false,
  });

  const { data: milestones } = useQuery<TimelineMilestone[]>({
    queryKey: ["/api/timeline"],
    retry: false,
  });

  const { data: reports } = useQuery<ProgressReport[]>({
    queryKey: ["/api/reports"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="serene-gradient w-16 h-16 rounded-full mx-auto mb-4 animate-pulse"></div>
          <p className="serene-text font-semibold">Loading your healing space... ✨</p>
        </div>
      </div>
    );
  }

  const completedMilestones = milestones?.filter(m => m.isCompleted) || [];
  const recentReport = reports?.[0];
  const recentJournalEntries = recentEntries?.slice(0, 3) || [];

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-6xl font-bold serene-text mb-4">
            Welcome back, {user?.firstName || 'Beautiful Soul'} 🌿
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            Your healing journey continues with each step you take ✨💛
          </p>
          <SereneProgress 
            value={completedMilestones.length * 20} 
            className="max-w-md mx-auto"
          />
          <p className="text-sm text-muted-foreground mt-2">
            Healing Progress: {completedMilestones.length} milestones completed 🌸
          </p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="grid md:grid-cols-3 gap-6 mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Link href="/journal">
            <Card className="glass-card border-0 hover:scale-105 transition-all duration-300 cursor-pointer h-full">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">
                  <span className="text-3xl block mb-2">📝</span>
                  Write in Journal
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground mb-4">Express your feelings gently and track your emotional journey</p>
                <Button className="w-full serene-gradient text-white">
                  Start Writing 😌
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/timeline">
            <Card className="glass-card border-0 hover:scale-105 transition-all duration-300 cursor-pointer h-full">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">
                  <span className="text-3xl block mb-2">🌈</span>
                  View Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">Visualize your healing progress with colorful milestones</p>
                <Button className="w-full rainbow-gradient text-white">
                  See Progress 🎯
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/community">
            <Card className="glass-card border-0 hover:scale-105 transition-all duration-300 cursor-pointer h-full">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">
                  <span className="text-3xl block mb-2">🤗</span>
                  Join Community
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">Connect with others and share your healing journey</p>
                <Button className="w-full rainbow-gradient text-white">
                  Connect 💖
                </Button>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Journal Entries */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">📖</span>
                  Recent Journal Entries
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentJournalEntries.length > 0 ? (
                  <div className="space-y-4">
                    {recentJournalEntries.map((entry) => (
                      <div key={entry.id} className="p-4 bg-white/50 rounded-lg border border-white/20">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl emoji-bounce">{entry.mood}</span>
                          <h3 className="font-semibold flex-1">{entry.title}</h3>
                          <span className="text-sm text-gray-500">
                            {new Date(entry.createdAt!).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-600 line-clamp-2">{entry.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <span className="text-4xl block mb-3">💭</span>
                    <p className="text-gray-600 mb-4">No journal entries yet. Start your healing journey by writing your first entry!</p>
                    <Link href="/journal">
                      <Button className="rainbow-gradient text-white">
                        Write First Entry ✨
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {/* This Week Progress */}
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">📊</span>
                  This Week
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Journal Entries</span>
                    <span className="font-semibold text-lg">{recentJournalEntries.length} 📝</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Milestones</span>
                    <span className="font-semibold text-lg">{completedMilestones.length} 🎯</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Mood Trend</span>
                    <span className="font-semibold text-lg">
                      {recentReport?.moodTrend === 'improving' ? '📈 Rising' : 
                       recentReport?.moodTrend === 'stable' ? '➡️ Stable' : '💙 Healing'}
                    </span>
                  </div>
                </div>
                {recentReport && (
                  <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-sm text-green-800 dark:text-green-200">
                      ✨ {recentReport.insights}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Support Resources */}
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">🆘</span>
                  Need Support?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 mb-4">
                    Remember, you're never alone in this journey 💙
                  </p>
                  <Link href="/resources">
                    <Button variant="outline" className="w-full">
                      Crisis Resources 🔒
                    </Button>
                  </Link>
                  <Link href="/community">
                    <Button variant="outline" className="w-full">
                      Community Support 🤗
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Inspirational Quote */}
            <Card className="glass-card border-0">
              <CardContent className="p-6 text-center">
                <span className="text-3xl block mb-3">🌱</span>
                <p className="text-lg font-medium rainbow-text mb-2">
                  "Healing takes time, and asking for help is a courageous step."
                </p>
                <p className="text-sm text-gray-500">
                  You're doing great ✨
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
