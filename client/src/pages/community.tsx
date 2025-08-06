import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { CommunityPost, InsertCommunityPost } from "@shared/schema";

const griefStages = [
  { value: "denial", label: "Denial", emoji: "😶", color: "bg-blue-100 text-blue-800" },
  { value: "anger", label: "Anger", emoji: "😤", color: "bg-red-100 text-red-800" },
  { value: "bargaining", label: "Bargaining", emoji: "🙏", color: "bg-yellow-100 text-yellow-800" },
  { value: "depression", label: "Depression", emoji: "😔", color: "bg-purple-100 text-purple-800" },
  { value: "acceptance", label: "Acceptance", emoji: "🕊️", color: "bg-green-100 text-green-800" },
  { value: "general", label: "General Support", emoji: "💙", color: "bg-gray-100 text-gray-800" },
];

const supportEmojis = ["💙", "🤗", "✨", "🌈", "🌿", "🕊️", "💪", "🙏"];

export default function Community() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isPosting, setIsPosting] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedStage, setSelectedStage] = useState("general");
  const [filterStage, setFilterStage] = useState<string>("all");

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

  const { data: posts, isLoading: postsLoading } = useQuery<CommunityPost[]>({
    queryKey: ["/api/community", filterStage === "all" ? undefined : filterStage],
    retry: false,
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: InsertCommunityPost) => {
      await apiRequest("POST", "/api/community", postData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
      toast({
        title: "Post Shared ✨",
        description: "Your story has been shared with the community 💙🤗",
      });
      setIsPosting(false);
      setTitle("");
      setContent("");
      setSelectedStage("general");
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
        description: "Failed to share your post. Please try again 🙏",
        variant: "destructive",
      });
    },
  });

  const upvotePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("POST", `/api/community/${postId}/upvote`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to show support. Please try again 🙏",
        variant: "destructive",
      });
    },
  });

  const addSupportEmojiMutation = useMutation({
    mutationFn: async ({ postId, emoji }: { postId: string; emoji: string }) => {
      await apiRequest("POST", `/api/community/${postId}/support`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add support emoji. Please try again 🙏",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      toast({
        title: "Please complete your post",
        description: "Both title and content are needed to share your story 📝",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      stage: selectedStage,
      isAnonymous: true,
    });
  };

  if (isLoading || postsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="rainbow-shimmer w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="rainbow-text font-semibold">Loading community... 🤗✨</p>
        </div>
      </div>
    );
  }

  const getStageInfo = (stage: string) => {
    return griefStages.find(s => s.value === stage) || griefStages[griefStages.length - 1];
  };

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
            Community Support 🤗
          </h1>
          <p className="text-xl text-gray-600">
            Share your story, connect with others, and find strength in community 💙✨
          </p>
        </motion.div>

        {/* Post Creation */}
        {isPosting ? (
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
                  Share Your Story
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Your post will be shared anonymously. This is a safe space for authentic expression 🔒💙
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="What would you like to share? 🌟"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="stage">Journey Stage</Label>
                    <Select value={selectedStage} onValueChange={setSelectedStage}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select your current stage" />
                      </SelectTrigger>
                      <SelectContent>
                        {griefStages.map((stage) => (
                          <SelectItem key={stage.value} value={stage.value}>
                            <span className="flex items-center gap-2">
                              <span>{stage.emoji}</span>
                              {stage.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="content">Your Story</Label>
                    <Textarea
                      id="content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Share your thoughts, feelings, or experiences. Your words might help someone else who's walking a similar path 💙"
                      className="mt-1 min-h-[150px]"
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button 
                      type="submit" 
                      className="rainbow-gradient text-white flex-1"
                      disabled={createPostMutation.isPending}
                    >
                      {createPostMutation.isPending ? "Sharing... 💫" : "Share Anonymously 🤗"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsPosting(false)}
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
              onClick={() => setIsPosting(true)}
              size="lg"
              className="rainbow-gradient text-white text-lg px-8 py-4"
            >
              <span className="mr-2">✍️</span>
              Share Your Story
            </Button>
          </motion.div>
        )}

        {/* Filter */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="glass-card border-0">
            <CardContent className="p-4">
              <div className="flex items-center gap-4 flex-wrap">
                <Label className="text-sm font-medium">Filter by stage:</Label>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={filterStage === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStage("all")}
                    className={filterStage === "all" ? "rainbow-gradient text-white" : ""}
                  >
                    All Posts 🌈
                  </Button>
                  {griefStages.map((stage) => (
                    <Button
                      key={stage.value}
                      variant={filterStage === stage.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterStage(stage.value)}
                      className={filterStage === stage.value ? "rainbow-gradient text-white" : ""}
                    >
                      {stage.emoji} {stage.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Community Posts */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {posts && posts.length > 0 ? (
            <div className="space-y-6">
              {posts.map((post) => {
                const stageInfo = getStageInfo(post.stage);
                return (
                  <Card key={post.id} className="glass-card border-0 hover:scale-[1.01] transition-transform duration-300">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge variant="secondary" className={stageInfo.color}>
                              {stageInfo.emoji} {stageInfo.label}
                            </Badge>
                            <span className="text-sm text-gray-500">
                              {new Date(post.createdAt!).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                          <CardTitle className="text-xl mb-2">{post.title}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 leading-relaxed mb-4 whitespace-pre-wrap">
                        {post.content}
                      </p>
                      
                      {/* Support Actions */}
                      <div className="flex items-center justify-between border-t pt-4">
                        <div className="flex items-center gap-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => upvotePostMutation.mutate(post.id)}
                            className="text-pink-600 hover:text-pink-700 hover:bg-pink-50"
                            disabled={upvotePostMutation.isPending}
                          >
                            💖 {post.upvotes} Support
                          </Button>
                          
                          <div className="flex items-center gap-1">
                            {supportEmojis.map((emoji) => (
                              <Button
                                key={emoji}
                                variant="ghost"
                                size="sm"
                                onClick={() => addSupportEmojiMutation.mutate({ postId: post.id, emoji })}
                                className="text-lg p-1 h-8 w-8 hover:scale-110 transition-transform"
                                disabled={addSupportEmojiMutation.isPending}
                              >
                                {emoji}
                              </Button>
                            ))}
                          </div>
                        </div>
                        
                        {post.supportEmojis && post.supportEmojis.length > 0 && (
                          <div className="flex items-center gap-1">
                            {post.supportEmojis.slice(0, 5).map((emoji, index) => (
                              <span key={index} className="text-lg">
                                {emoji}
                              </span>
                            ))}
                            {post.supportEmojis.length > 5 && (
                              <span className="text-sm text-gray-500">
                                +{post.supportEmojis.length - 5}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="glass-card border-0">
              <CardContent className="text-center py-12">
                <span className="text-6xl block mb-4">🤗</span>
                <h3 className="text-2xl font-bold rainbow-text mb-4">
                  {filterStage === "all" ? "Be the First to Share" : `No ${getStageInfo(filterStage).label} posts yet`}
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {filterStage === "all" 
                    ? "Start the conversation by sharing your story. Your words might be exactly what someone else needs to hear today 💙✨"
                    : `Be the first to share your experience in the ${getStageInfo(filterStage).label} stage. Your story could help others who are walking a similar path 🌟`
                  }
                </p>
                <Button 
                  onClick={() => setIsPosting(true)}
                  className="rainbow-gradient text-white"
                  size="lg"
                >
                  Share Your Story 💫
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Community Guidelines */}
        <motion.div
          className="mt-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-center text-xl rainbow-text">
                Community Guidelines 🌈
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">💙 Be Kind & Supportive</h4>
                  <p>Treat others with compassion and respect. We're all on different paths of healing.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">🔒 Respect Privacy</h4>
                  <p>Keep personal information private. What's shared here stays here.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">✨ Share Authentically</h4>
                  <p>Your genuine experiences help others feel less alone in their journey.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">🆘 Seek Professional Help</h4>
                  <p>This community is supportive but not a replacement for professional care.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
