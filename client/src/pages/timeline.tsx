import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { GriefTimeline } from "@/components/grief-timeline";
import { SereneProgress } from "@/components/rainbow-progress";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { TimelineMilestone } from "@shared/schema";

const griefStages = [
  { stage: "denial", emoji: "😶", name: "Denial", color: "bg-blue-100 text-blue-800" },
  { stage: "anger", emoji: "😤", name: "Anger", color: "bg-red-100 text-red-800" },
  { stage: "bargaining", emoji: "🙏", name: "Bargaining", color: "bg-yellow-100 text-yellow-800" },
  { stage: "depression", emoji: "😔", name: "Depression", color: "bg-purple-100 text-purple-800" },
  { stage: "acceptance", emoji: "🕊️", name: "Acceptance", color: "bg-green-100 text-green-800" },
];

export default function Timeline() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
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

  const { data: milestones, isLoading: milestonesLoading } = useQuery<TimelineMilestone[]>({
    queryKey: ["/api/timeline"],
    retry: false,
  });

  const completeMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: string) => {
      await apiRequest("PUT", `/api/timeline/${milestoneId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timeline"] });
      toast({
        title: "Milestone Completed! 🎉",
        description: "Congratulations on taking another step in your healing journey ✨💙",
      });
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
        description: "Failed to complete milestone. Please try again 🙏",
        variant: "destructive",
      });
    },
  });

  if (isLoading || milestonesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="rainbow-shimmer w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="rainbow-text font-semibold">Loading your timeline... 🌈✨</p>
        </div>
      </div>
    );
  }

  const completedMilestones = milestones?.filter(m => m.isCompleted) || [];
  const progressPercentage = milestones?.length ? (completedMilestones.length / milestones.length) * 100 : 0;

  // Group milestones by stage
  const milestonesByStage = milestones?.reduce((acc, milestone) => {
    if (!acc[milestone.stage]) {
      acc[milestone.stage] = [];
    }
    acc[milestone.stage].push(milestone);
    return acc;
  }, {} as Record<string, TimelineMilestone[]>) || {};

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
            Your Healing Timeline 🌈
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Visualize your grief journey with colorful milestones and celebrate every step forward ✨
          </p>
          
          <div className="max-w-md mx-auto">
            <RainbowProgress value={progressPercentage} />
            <p className="text-sm text-gray-500 mt-2">
              {completedMilestones.length} of {milestones?.length || 0} milestones completed 🎯
            </p>
          </div>
        </motion.div>

        {/* Grief Stages Overview */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-center text-2xl rainbow-text">
                Understanding Your Journey 🧭
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-gray-600 mb-6">
                Grief is not linear. You might move through these stages in any order, revisit them, or experience multiple stages at once. That's completely normal and part of your unique healing process 💙
              </p>
              <div className="grid md:grid-cols-5 gap-4">
                {griefStages.map((stage) => (
                  <div key={stage.stage} className="text-center">
                    <div className="text-4xl mb-2 emoji-bounce">{stage.emoji}</div>
                    <Badge variant="secondary" className={stage.color}>
                      {stage.name}
                    </Badge>
                    <div className="text-xs text-gray-500 mt-1">
                      {milestonesByStage[stage.stage]?.length || 0} milestones
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Timeline Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {milestones && milestones.length > 0 ? (
            <GriefTimeline 
              milestones={milestones} 
              onComplete={(milestone) => completeMilestoneMutation.mutate(milestone.id)}
              isCompleting={completeMilestoneMutation.isPending}
            />
          ) : (
            <Card className="glass-card border-0">
              <CardContent className="text-center py-12">
                <span className="text-6xl block mb-4">🌱</span>
                <h3 className="text-2xl font-bold rainbow-text mb-4">
                  Your Timeline is Being Prepared
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  We're creating personalized milestones for your healing journey. These will help you track your progress and celebrate important moments ✨🌈
                </p>
                <Button 
                  className="rainbow-gradient text-white"
                  size="lg"
                  onClick={() => {
                    // This would typically create default milestones
                    toast({
                      title: "Timeline Setup",
                      description: "Your personalized timeline will be ready soon! 🌟",
                    });
                  }}
                >
                  Set Up My Timeline 🎯
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Milestone Summary by Stage */}
        <motion.div
          className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          {griefStages.map((stage) => {
            const stageMilestones = milestonesByStage[stage.stage] || [];
            const completedCount = stageMilestones.filter(m => m.isCompleted).length;
            
            return (
              <Card key={stage.stage} className="glass-card border-0">
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2">
                    <span className="text-3xl">{stage.emoji}</span>
                    {stage.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-2xl font-bold rainbow-text mb-2">
                    {completedCount}/{stageMilestones.length}
                  </div>
                  <p className="text-sm text-gray-600">
                    milestones completed
                  </p>
                  {stageMilestones.length > 0 && (
                    <RainbowProgress 
                      value={(completedCount / stageMilestones.length) * 100} 
                      className="mt-3"
                    />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {/* Encouragement Message */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <Card className="glass-card border-0 max-w-2xl mx-auto">
            <CardContent className="p-8">
              <span className="text-4xl block mb-4">🌟</span>
              <h3 className="text-2xl font-bold rainbow-text mb-4">
                Remember: You're Doing Great
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Every milestone you complete, no matter how small it might seem, is a victory worth celebrating. Your healing journey is unique and valid. Take your time, be gentle with yourself, and know that you're stronger than you realize 💙✨🌈
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
