import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BookOpen, Clock, Star, Search, CheckCircle, ArrowLeft } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { GriefEducation, EducationProgress } from "@shared/schema";

const categories = [
  { value: "stages", label: "Grief Stages", emoji: "🔄" },
  { value: "coping", label: "Coping Strategies", emoji: "💪" },
  { value: "myths", label: "Grief Myths", emoji: "🤔" },
  { value: "types", label: "Types of Loss", emoji: "💔" },
];

export default function EducationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedArticle, setSelectedArticle] = useState<GriefEducation | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [articleRating, setArticleRating] = useState(0);
  const [showRating, setShowRating] = useState(false);

  const { data: articles, isLoading: articlesLoading } = useQuery<GriefEducation[]>({
    queryKey: ["/api/education", selectedCategory],
    enabled: !!user,
  });

  const { data: progress } = useQuery<EducationProgress[]>({
    queryKey: ["/api/education/progress"],
    enabled: !!user,
  });

  const markReadMutation = useMutation({
    mutationFn: async ({ articleId, rating }: { articleId: string; rating?: number }) => {
      const response = await apiRequest("POST", `/api/education/${articleId}/read`, { rating });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/education/progress"] });
      setShowRating(false);
      setSelectedArticle(null);
      toast({ title: "Progress saved", description: "Article marked as read." });
    },
  });

  const filteredArticles = articles?.filter(article => 
    !searchQuery || 
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.summary?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getProgressForArticle = (articleId: string) => {
    return progress?.find(p => p.articleId === articleId);
  };

  const getOverallProgress = () => {
    if (!articles?.length || !progress?.length) return 0;
    return Math.round((progress.length / articles.length) * 100);
  };

  const handleFinishReading = () => {
    if (!selectedArticle) return;
    
    const existingProgress = getProgressForArticle(selectedArticle.id);
    if (existingProgress) {
      setSelectedArticle(null);
      return;
    }
    
    setShowRating(true);
  };

  const submitRating = () => {
    if (!selectedArticle) return;
    markReadMutation.mutate({
      articleId: selectedArticle.id,
      rating: articleRating || undefined,
    });
  };

  if (articlesLoading) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading articles...</div>;
  }

  if (selectedArticle) {
    const articleProgress = getProgressForArticle(selectedArticle.id);
    
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => setSelectedArticle(null)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Library
          </Button>
          {articleProgress && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              Read
            </Badge>
          )}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-2xl mb-2">
                  <span className="text-2xl">{selectedArticle.emoji}</span>
                  {selectedArticle.title}
                </CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <Badge variant="outline" className="capitalize">{selectedArticle.category}</Badge>
                  {selectedArticle.readingTime && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {selectedArticle.readingTime} min read
                    </span>
                  )}
                </div>
                {selectedArticle.summary && (
                  <p className="text-muted-foreground mt-3 text-lg leading-relaxed">
                    {selectedArticle.summary}
                  </p>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-gray max-w-none">
              <div className="whitespace-pre-line text-foreground leading-relaxed">
                {selectedArticle.content}
              </div>
            </div>
            
            <div className="flex justify-center mt-8 pt-6 border-t">
              <Button onClick={handleFinishReading}>
                {articleProgress ? "Close Article" : "Mark as Read"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Rating Dialog */}
        <Dialog open={showRating} onOpenChange={setShowRating}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>How helpful was this article?</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-muted-foreground text-center">
                Your feedback helps us recommend better content
              </p>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setArticleRating(rating)}
                    className={`text-2xl transition-colors ${
                      articleRating >= rating ? 'text-yellow-500' : 'text-gray-300'
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => submitRating()} className="flex-1">
                  Skip Rating
                </Button>
                <Button onClick={submitRating} disabled={articleRating === 0} className="flex-1">
                  Submit
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Grief Education Library 📚</h1>
        <p className="text-muted-foreground">Learn about grief, healing, and coping strategies</p>
      </div>

      {/* Progress Overview */}
      {progress?.length && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Reading Progress</span>
              <span className="text-sm text-muted-foreground">{progress.length}/{articles?.length || 0} articles</span>
            </div>
            <Progress value={getOverallProgress()} className="w-full" />
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedCategory === null ? "default" : "outline"}
          onClick={() => setSelectedCategory(null)}
          size="sm"
        >
          All Articles
        </Button>
        {categories.map((category) => (
          <Button
            key={category.value}
            variant={selectedCategory === category.value ? "default" : "outline"}
            onClick={() => setSelectedCategory(category.value)}
            size="sm"
            className="flex items-center gap-1"
          >
            <span>{category.emoji}</span>
            {category.label}
          </Button>
        ))}
      </div>

      {/* Articles Grid */}
      {filteredArticles?.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => {
            const articleProgress = getProgressForArticle(article.id);
            
            return (
              <Card 
                key={article.id} 
                className="cursor-pointer hover:shadow-md transition-shadow relative"
                onClick={() => setSelectedArticle(article)}
              >
                {articleProgress && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="flex items-start gap-2 text-lg">
                    <span className="text-xl">{article.emoji}</span>
                    <div className="flex-1">
                      {article.title}
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs capitalize">
                          {article.category}
                        </Badge>
                        {article.readingTime && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {article.readingTime} min
                          </span>
                        )}
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {article.summary && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {article.summary}
                    </p>
                  )}
                  {articleProgress && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                      <span className="text-xs text-muted-foreground">Read</span>
                      {articleProgress.rating && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: articleProgress.rating }).map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : searchQuery ? (
        <Card className="text-center py-12">
          <CardContent>
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No articles found</h3>
            <p className="text-muted-foreground">
              Try searching with different keywords
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No articles available</h3>
            <p className="text-muted-foreground">
              Educational content will be available soon
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}