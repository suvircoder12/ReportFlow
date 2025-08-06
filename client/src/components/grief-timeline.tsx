import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Star } from "lucide-react";
import { motion } from "framer-motion";
import type { TimelineMilestone } from "@shared/schema";

interface GriefTimelineProps {
  milestones: TimelineMilestone[];
  onComplete: (milestone: TimelineMilestone) => void;
  isCompleting: boolean;
}

const stageColors = {
  denial: "from-blue-400 to-blue-600",
  anger: "from-red-400 to-red-600", 
  bargaining: "from-yellow-400 to-yellow-600",
  depression: "from-purple-400 to-purple-600",
  acceptance: "from-green-400 to-green-600",
};

const stageEmojis = {
  denial: "😶",
  anger: "😤", 
  bargaining: "🙏",
  depression: "😔",
  acceptance: "🕊️",
};

export default function GriefTimeline({ milestones, onComplete, isCompleting }: GriefTimelineProps) {
  const [selectedMilestone, setSelectedMilestone] = useState<TimelineMilestone | null>(null);

  // Sort milestones by creation date
  const sortedMilestones = [...milestones].sort((a, b) => 
    new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime()
  );

  const completedCount = milestones.filter(m => m.isCompleted).length;
  const progressPercentage = milestones.length > 0 ? (completedCount / milestones.length) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Timeline Header */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-3xl font-bold rainbow-text mb-4">
          Your Healing Timeline 🌈
        </h2>
        <div className="max-w-md mx-auto">
          <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
            <motion.div 
              className="h-full rainbow-gradient"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full animate-pulse" />
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {completedCount} of {milestones.length} milestones completed ✨
          </p>
        </div>
      </motion.div>

      {/* Timeline Visualization */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-300 via-blue-300 via-green-300 via-yellow-300 to-pink-300 rounded-full"></div>
        
        {/* Milestones */}
        <div className="space-y-6">
          {sortedMilestones.map((milestone, index) => {
            const stageColor = stageColors[milestone.stage as keyof typeof stageColors] || "from-gray-400 to-gray-600";
            const stageEmoji = stageEmojis[milestone.stage as keyof typeof stageEmojis] || "🌟";
            
            return (
              <motion.div
                key={milestone.id}
                className="relative flex items-start gap-6"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                {/* Timeline node */}
                <div className="relative z-10 flex-shrink-0">
                  <motion.div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${stageColor} flex items-center justify-center shadow-lg`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {milestone.isCompleted ? (
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    ) : (
                      <Circle className="w-8 h-8 text-white" />
                    )}
                  </motion.div>
                  
                  {/* Stage emoji */}
                  <div className="absolute -top-1 -right-1 text-2xl bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-md">
                    {stageEmoji}
                  </div>
                  
                  {milestone.isCompleted && (
                    <motion.div
                      className="absolute -bottom-1 -right-1"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: "spring" }}
                    >
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    </motion.div>
                  )}
                </div>

                {/* Milestone content */}
                <Card 
                  className={`flex-1 glass-card border-0 cursor-pointer hover:scale-[1.02] transition-transform duration-300 ${
                    milestone.isCompleted ? 'bg-green-50/50' : ''
                  }`}
                  onClick={() => setSelectedMilestone(milestone)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="flex items-center gap-3">
                        <span className="text-2xl">{milestone.emoji}</span>
                        <div>
                          <h3 className="text-lg">{milestone.title}</h3>
                          <Badge 
                            variant="secondary" 
                            className={`mt-1 ${
                              milestone.stage === 'denial' ? 'bg-blue-100 text-blue-800' :
                              milestone.stage === 'anger' ? 'bg-red-100 text-red-800' :
                              milestone.stage === 'bargaining' ? 'bg-yellow-100 text-yellow-800' :
                              milestone.stage === 'depression' ? 'bg-purple-100 text-purple-800' :
                              milestone.stage === 'acceptance' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {milestone.stage.charAt(0).toUpperCase() + milestone.stage.slice(1)}
                          </Badge>
                        </div>
                      </CardTitle>
                      
                      <div className="text-right">
                        <div className="text-sm text-gray-500">
                          {milestone.isCompleted ? (
                            <>
                              <div>Completed 🎉</div>
                              <div className="text-xs">
                                {milestone.completedAt ? new Date(milestone.completedAt).toLocaleDateString() : ''}
                              </div>
                            </>
                          ) : (
                            <div>In Progress 🌱</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  {milestone.description && (
                    <CardContent>
                      <p className="text-gray-600">{milestone.description}</p>
                      
                      {!milestone.isCompleted && (
                        <motion.div
                          className="mt-4"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              onComplete(milestone);
                            }}
                            disabled={isCompleting}
                            className="rainbow-gradient text-white"
                            size="sm"
                          >
                            {isCompleting ? "Completing... ⏳" : "Mark Complete ✨"}
                          </Button>
                        </motion.div>
                      )}
                    </CardContent>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Milestone Detail Modal */}
      {selectedMilestone && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSelectedMilestone(null)}
        >
          <motion.div
            className="glass-card max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <span className="text-4xl">{selectedMilestone.emoji}</span>
                  <div className="flex-1">
                    <h2 className="text-2xl rainbow-text">{selectedMilestone.title}</h2>
                    <Badge variant="secondary" className="mt-2">
                      {selectedMilestone.stage.charAt(0).toUpperCase() + selectedMilestone.stage.slice(1)} Stage
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedMilestone(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </Button>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {selectedMilestone.description && (
                  <p className="text-gray-700 leading-relaxed">
                    {selectedMilestone.description}
                  </p>
                )}
                
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div>
                    <strong>Created:</strong> {new Date(selectedMilestone.createdAt!).toLocaleDateString()}
                  </div>
                  {selectedMilestone.completedAt && (
                    <div>
                      <strong>Completed:</strong> {new Date(selectedMilestone.completedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
                
                {selectedMilestone.isCompleted ? (
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <span className="text-3xl block mb-2">🎉</span>
                    <p className="text-green-800 font-semibold">
                      Congratulations on completing this milestone!
                    </p>
                    <p className="text-green-600 text-sm mt-1">
                      Every step forward is a victory worth celebrating ✨
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Button
                      onClick={() => {
                        onComplete(selectedMilestone);
                        setSelectedMilestone(null);
                      }}
                      disabled={isCompleting}
                      className="rainbow-gradient text-white"
                    >
                      {isCompleting ? "Completing... ⏳" : "Mark as Complete 🌟"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}

      {/* Encouragement footer */}
      <motion.div
        className="text-center p-6 glass-card rounded-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <span className="text-3xl block mb-3">🌟</span>
        <h3 className="text-xl font-bold rainbow-text mb-2">
          Every Step Counts
        </h3>
        <p className="text-gray-600">
          Your healing journey is unique and valuable. Take your time, celebrate small wins, 
          and remember that progress isn't always linear. You're doing amazingly well 💙✨🌈
        </p>
      </motion.div>
    </div>
  );
}
