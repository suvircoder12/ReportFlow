import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, MessageCircle, Heart, Send, UserPlus, Clock } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SupportBuddy, BuddyMessage } from "@shared/schema";
import { format } from "date-fns";

const griefStages = [
  { value: "denial", label: "Denial", emoji: "😶" },
  { value: "anger", label: "Anger", emoji: "😤" },
  { value: "bargaining", label: "Bargaining", emoji: "🙏" },
  { value: "depression", label: "Depression", emoji: "😔" },
  { value: "acceptance", label: "Acceptance", emoji: "🕊️" },
];

export default function SupportBuddiesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedBuddy, setSelectedBuddy] = useState<SupportBuddy | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [selectedStage, setSelectedStage] = useState("");
  const [messageText, setMessageText] = useState("");

  const { data: buddies, isLoading: buddiesLoading } = useQuery<SupportBuddy[]>({
    queryKey: ["/api/support-buddies"],
    enabled: !!user,
  });

  const { data: messages, isLoading: messagesLoading } = useQuery<BuddyMessage[]>({
    queryKey: ["/api/support-buddies", selectedBuddy?.id, "messages"],
    enabled: !!selectedBuddy,
    refetchInterval: 5000, // Refresh messages every 5 seconds
  });

  const findBuddyMutation = useMutation({
    mutationFn: async (stage: string) => {
      const response = await apiRequest("POST", "/api/support-buddies/match", { stage });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/support-buddies"] });
      if (data.matched) {
        toast({ title: "Buddy matched!", description: "You've been connected with a support buddy." });
      } else {
        toast({ title: "Looking for buddy", description: "We'll notify you when someone is available to connect." });
      }
      setIsMatching(false);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { buddyConnectionId: string; content: string }) => {
      const response = await apiRequest("POST", "/api/support-buddies/messages", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support-buddies", selectedBuddy?.id, "messages"] });
      setMessageText("");
    },
  });

  const handleFindBuddy = () => {
    if (!selectedStage) {
      toast({ title: "Please select a stage", description: "Choose which grief stage you're currently experiencing." });
      return;
    }
    findBuddyMutation.mutate(selectedStage);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuddy || !messageText.trim()) return;
    
    sendMessageMutation.mutate({
      buddyConnectionId: selectedBuddy.id,
      content: messageText.trim(),
    });
  };

  const getBuddyPartnerName = (buddy: SupportBuddy) => {
    // In a real app, you'd fetch user details for the partner
    // For now, we'll show anonymous names
    return buddy.userId1 === user?.id ? "Support Buddy" : "Support Buddy";
  };

  const getActiveBuddies = () => {
    return buddies?.filter(buddy => buddy.status === 'active') || [];
  };

  const getPendingBuddies = () => {
    return buddies?.filter(buddy => buddy.status === 'pending') || [];
  };

  if (buddiesLoading) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading support buddies...</div>;
  }

  if (selectedBuddy) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => setSelectedBuddy(null)}>
            ← Back to Buddies
          </Button>
          <div className="text-center">
            <h2 className="font-semibold">{getBuddyPartnerName(selectedBuddy)}</h2>
            <Badge variant="outline" className="capitalize">
              {selectedBuddy.matchedStage} stage
            </Badge>
          </div>
        </div>

        <Card className="h-[600px] flex flex-col">
          <CardHeader className="flex-shrink-0">
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Support Chat
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              This is a safe, anonymous space to share and support each other
            </p>
          </CardHeader>
          
          <CardContent className="flex-1 flex flex-col min-h-0">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messagesLoading ? (
                <div className="text-center text-muted-foreground">Loading messages...</div>
              ) : messages?.length ? (
                messages.map((message) => {
                  const isOwn = message.senderId === user?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          isOwn
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {format(new Date(message.createdAt), 'HH:mm')}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No messages yet. Start the conversation!</p>
                </div>
              )}
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type a supportive message..."
                className="flex-1"
                disabled={sendMessageMutation.isPending}
              />
              <Button type="submit" disabled={!messageText.trim() || sendMessageMutation.isPending}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeBuddies = getActiveBuddies();
  const pendingBuddies = getPendingBuddies();

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Support Buddies 🤝</h1>
        <p className="text-muted-foreground">Connect with others who understand your journey</p>
      </div>

      {/* Active Connections */}
      {activeBuddies.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Users className="h-5 w-5" />
            Active Connections ({activeBuddies.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeBuddies.map((buddy) => (
              <Card 
                key={buddy.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedBuddy(buddy)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-rose-500" />
                    {getBuddyPartnerName(buddy)}
                  </CardTitle>
                  <Badge variant="outline" className="w-fit capitalize">
                    {buddy.matchedStage} stage
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Connected {format(new Date(buddy.createdAt), 'MMM d')}</span>
                    <Button size="sm" variant="ghost">
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Pending Connections */}
      {pendingBuddies.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Connections ({pendingBuddies.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pendingBuddies.map((buddy) => (
              <Card key={buddy.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-yellow-500" />
                    Looking for Buddy
                  </CardTitle>
                  <Badge variant="outline" className="w-fit capitalize">
                    {buddy.matchedStage} stage
                  </Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    We're looking for someone in the same grief stage to connect with you.
                  </p>
                  <div className="text-xs text-muted-foreground mt-2">
                    Requested {format(new Date(buddy.createdAt), 'MMM d')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Find New Buddy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Find a Support Buddy
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            Connect with someone who is going through a similar grief stage for mutual support and understanding.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Which grief stage are you currently experiencing?</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
              {griefStages.map((stage) => (
                <label
                  key={stage.value}
                  className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedStage === stage.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-secondary/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="stage"
                    value={stage.value}
                    checked={selectedStage === stage.value}
                    onChange={(e) => setSelectedStage(e.target.value)}
                    className="sr-only"
                  />
                  <span className="text-xl">{stage.emoji}</span>
                  <span className="font-medium">{stage.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">How it works:</h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• We'll match you with someone in the same grief stage</li>
              <li>• All conversations remain anonymous and supportive</li>
              <li>• You can disconnect at any time if needed</li>
              <li>• Focus on mutual support and understanding</li>
            </ul>
          </div>

          <Button 
            onClick={handleFindBuddy}
            disabled={!selectedStage || findBuddyMutation.isPending}
            className="w-full"
          >
            {findBuddyMutation.isPending ? "Finding buddy..." : "Find Support Buddy"}
          </Button>
        </CardContent>
      </Card>

      {/* No connections yet */}
      {!activeBuddies.length && !pendingBuddies.length && (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No support buddies yet</h3>
            <p className="text-muted-foreground mb-4">
              Connect with someone who understands what you're going through
            </p>
          </CardContent>
        </Card>
      )}

      {/* Matching Dialog */}
      <Dialog open={isMatching} onOpenChange={setIsMatching}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Finding your support buddy...</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">
              Looking for someone in the {selectedStage} stage to connect with you.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}