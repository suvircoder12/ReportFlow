import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle } from "lucide-react";

interface TimelineMilestone {
  id: string;
  title: string;
  description: string;
  stage: string;
  isCompleted: boolean;
  completedAt?: string;
  emoji: string;
}

interface GriefTimelineProps {
  milestones: TimelineMilestone[];
  onMilestoneToggle: (id: string) => void;
}

export function GriefTimeline({ milestones, onMilestoneToggle }: GriefTimelineProps) {
  const stages = [
    { name: "Denial", color: "bg-red-100 text-red-800", emoji: "🚫" },
    { name: "Anger", color: "bg-orange-100 text-orange-800", emoji: "😤" },
    { name: "Bargaining", color: "bg-yellow-100 text-yellow-800", emoji: "🤝" },
    { name: "Depression", color: "bg-blue-100 text-blue-800", emoji: "😔" },
    { name: "Acceptance", color: "bg-green-100 text-green-800", emoji: "🕊️" },
    { name: "Growth", color: "bg-purple-100 text-purple-800", emoji: "🌱" },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {milestones.map((milestone, index) => (
          <Card 
            key={milestone.id} 
            className={`transition-all duration-300 ${
              milestone.isCompleted ? 'serene-gradient border-0' : 'glass-card'
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMilestoneToggle(milestone.id)}
                    className="p-1 h-auto"
                  >
                    {milestone.isCompleted ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground" />
                    )}
                  </Button>
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <span>{milestone.emoji}</span>
                      {milestone.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        variant="secondary"
                        className={
                          stages.find(s => s.name === milestone.stage)?.color || 
                          "bg-gray-100 text-gray-800"
                        }
                      >
                        {stages.find(s => s.name === milestone.stage)?.emoji} {milestone.stage}
                      </Badge>
                      {milestone.isCompleted && milestone.completedAt && (
                        <span className="text-xs text-muted-foreground">
                          Completed {new Date(milestone.completedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {milestone.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}