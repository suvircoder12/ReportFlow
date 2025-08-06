import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, MessageCircle, ThumbsUp, Plus, Users, BookOpen, Send } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CommunityPost, DiscussionThread, ThreadResponse } from "@shared/schema";
import { format } from "date-fns";

const griefStages = [
  { value: "", label: "All Stages", emoji: "🌈" },
  { value: "denial", label: "Denial", emoji: "😶" },
  { value: "anger", label: "Anger", emoji: "😤" },
  { value: "bargaining", label: "Bargaining", emoji: "🙏" },
  { value: "depression", label: "Depression", emoji: "😔" },
  { value: "acceptance", label: "Acceptance", emoji: "🕊️" },
];

const discussionCategories = [
  { value: "", label: "All Topics", emoji: "💬" },
  { value: "loss_type", label: "Types of Loss", emoji: "💔" },
  { value: "age_group", label: "Age Groups", emoji: "👨‍👩‍👧‍👦" },
  { value: "stage", label: "Grief Stages", emoji: "🔄" },
  { value: "general", label: "General Support", emoji: "🤗" },
];

export default function CommunityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedStage, setSelectedStage] = useState("");
  const [selectedDiscussionCategory, setSelectedDiscussionCategory] = useState("");
  const [selectedThread, setSelectedThread] = useState<DiscussionThread | null>(null);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [responseText, setResponseText] = useState("");

  const { data: posts, isLoading: postsLoading } = useQuery<CommunityPost[]>({
    queryKey: ["/api/community", selectedStage],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: threads, isLoading: threadsLoading } = useQuery<DiscussionThread[]>({
    queryKey: ["/api/discussions", selectedDiscussionCategory],
  });

  const { data: responses, isLoading: responsesLoading } = useQuery<ThreadResponse[]>({
    queryKey: ["/api/discussions", selectedThread?.id, "responses"],
    enabled: !!selectedThread,
    refetchInterval: 10000, // Refresh responses every 10 seconds
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/community", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
      setIsCreatingPost(false);
      toast({ title: "Post shared", description: "Your experience has been shared with the community." });
    },
  });

  const upvotePostMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/community/${id}/upvote`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
    },
  });

  const addSupportEmojiMutation = useMutation({
    mutationFn: async ({ id, emoji }: { id: string; emoji: string }) => {
      const response = await apiRequest("POST", `/api/community/${id}/support`, { emoji });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
    },
  });

  const createResponseMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", `/api/discussions/${selectedThread?.id}/responses`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discussions", selectedThread?.id, "responses"] });
      setResponseText("");
    },
  });

  const [postForm, setPostForm] = useState({
    title: "",
    content: "",
    stage: "acceptance",
    isAnonymous: true,
  });

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    createPostMutation.mutate(postForm);
  };

  const handleCreateResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!responseText.trim()) return;
    createResponseMutation.mutate({ content: responseText.trim(), isAnonymous: true });
  };

  const supportEmojis = ["💙", "🤗", "🌟", "🙏", "💪", "🌈"];

  if (selectedThread) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => setSelectedThread(null)}>
            ← Back to Discussions
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">{selectedThread.emoji}</span>
              {selectedThread.title}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="capitalize">{selectedThread.category}</Badge>
            </div>
            <p className="text-muted-foreground">{selectedThread.description}</p>
          </CardHeader>
        </Card>

        <div className="mt-6 space-y-6">
          <h3 className="text-lg font-semibold">Discussion ({responses?.length || 0})</h3>
          
          {user && (
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleCreateResponse} className="space-y-4">
                  <Textarea
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    placeholder="Share your thoughts or experience..."
                    rows={3}
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Your response will be anonymous</span>
                    <Button type="submit" disabled={!responseText.trim() || createResponseMutation.isPending}>
                      <Send className="h-4 w-4 mr-2" />
                      {createResponseMutation.isPending ? "Posting..." : "Post Response"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {responsesLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading responses...</div>
            ) : responses?.length ? (
              responses.map((response) => (
                <Card key={response.id}>
                  <CardContent className="pt-6">
                    <p className="whitespace-pre-line mb-4">{response.content}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {response.supportEmojis?.slice(0, 5).map((emoji, i) => (
                          <span key={i} className="text-lg">{emoji}</span>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(response.createdAt), 'MMM d, h:mm a')}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No responses yet. Be the first to share your thoughts.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Community Support 💙</h1>
        <p className="text-muted-foreground">Connect with others who understand your journey</p>
      </div>

      <Tabs defaultValue="posts" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="posts" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Stories & Experiences
          </TabsTrigger>
          <TabsTrigger value="discussions" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Topic Discussions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {griefStages.map((stage) => (
                <Button
                  key={stage.value}
                  variant={selectedStage === stage.value ? "default" : "outline"}
                  onClick={() => setSelectedStage(stage.value)}
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <span>{stage.emoji}</span>
                  {stage.label}
                </Button>
              ))}
            </div>
            {user && (
              <Dialog open={isCreatingPost} onOpenChange={setIsCreatingPost}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Share Experience
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Share Your Experience</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreatePost} className="space-y-4">
                    <div>
                      <Label htmlFor="post-title">Title</Label>
                      <Input
                        id="post-title"
                        value={postForm.title}
                        onChange={(e) => setPostForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Share what's on your heart..."
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="post-content">Your Experience</Label>
                      <Textarea
                        id="post-content"
                        value={postForm.content}
                        onChange={(e) => setPostForm(prev => ({ ...prev, content: e.target.value }))}
                        placeholder="Tell your story, share wisdom, or ask for support..."
                        rows={4}
                        required
                      />
                    </div>
                    
                    <div>
                      <Label>Grief Stage</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {griefStages.slice(1).map((stage) => (
                          <label
                            key={stage.value}
                            className={`flex items-center space-x-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                              postForm.stage === stage.value
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:bg-secondary/50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="stage"
                              value={stage.value}
                              checked={postForm.stage === stage.value}
                              onChange={(e) => setPostForm(prev => ({ ...prev, stage: e.target.value }))}
                              className="sr-only"
                            />
                            <span>{stage.emoji}</span>
                            <span className="text-sm">{stage.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        🔒 Your post will be shared anonymously to protect your privacy while providing support to others.
                      </p>
                    </div>
                    
                    <Button type="submit" className="w-full" disabled={createPostMutation.isPending}>
                      {createPostMutation.isPending ? "Sharing..." : "Share Experience"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>

          <div className="space-y-4">
            {postsLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading community posts...</div>
            ) : posts?.length ? (
              posts.map((post) => (
                <Card key={post.id} className="hover:shadow-sm transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg mb-2">{post.title}</CardTitle>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="capitalize">{post.stage}</Badge>
                          <span className="text-xs text-muted-foreground">Anonymous</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-line mb-4">{post.content}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => upvotePostMutation.mutate(post.id)}
                          className="flex items-center gap-1"
                        >
                          <ThumbsUp className="h-4 w-4" />
                          {post.upvotes || 0}
                        </Button>
                        
                        <div className="flex items-center gap-1">
                          {supportEmojis.map((emoji) => (
                            <Button
                              key={emoji}
                              size="sm"
                              variant="ghost"
                              className="text-lg p-1 h-8 w-8"
                              onClick={() => addSupportEmojiMutation.mutate({ id: post.id, emoji })}
                            >
                              {emoji}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(post.createdAt), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    
                    {post.supportEmojis?.length > 0 && (
                      <div className="flex items-center gap-1 mt-3 pt-3 border-t">
                        {post.supportEmojis.slice(0, 10).map((emoji, i) => (
                          <span key={i} className="text-lg">{emoji}</span>
                        ))}
                        {post.supportEmojis.length > 10 && (
                          <span className="text-xs text-muted-foreground">
                            +{post.supportEmojis.length - 10} more
                          </span>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first to share your experience and support others
                  </p>
                  {user && (
                    <Button onClick={() => setIsCreatingPost(true)}>
                      Share Your Experience
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="discussions" className="space-y-6">
          <div className="flex gap-2 flex-wrap">
            {discussionCategories.map((category) => (
              <Button
                key={category.value}
                variant={selectedDiscussionCategory === category.value ? "default" : "outline"}
                onClick={() => setSelectedDiscussionCategory(category.value)}
                size="sm"
                className="flex items-center gap-1"
              >
                <span>{category.emoji}</span>
                {category.label}
              </Button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {threadsLoading ? (
              <div className="col-span-2 text-center py-8 text-muted-foreground">Loading discussions...</div>
            ) : threads?.length ? (
              threads.map((thread) => (
                <Card 
                  key={thread.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedThread(thread)}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <span className="text-xl">{thread.emoji}</span>
                      {thread.title}
                    </CardTitle>
                    <Badge variant="outline" className="w-fit capitalize">{thread.category}</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {thread.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Active discussion</span>
                      <MessageCircle className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-2 text-center py-12">
                <CardContent>
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No discussions available</h3>
                  <p className="text-muted-foreground">Discussion topics will be available soon</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}