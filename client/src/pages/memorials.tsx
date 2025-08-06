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
import { Plus, Heart, Calendar, User, Image, BookOpen, Trash2, Edit } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Memorial, MemorialMemory } from "@shared/schema";
import { format } from "date-fns";

export default function MemorialsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedMemorial, setSelectedMemorial] = useState<Memorial | null>(null);
  const [isCreatingMemorial, setIsCreatingMemorial] = useState(false);
  const [isAddingMemory, setIsAddingMemory] = useState(false);

  const { data: memorials, isLoading: memorialsLoading } = useQuery<Memorial[]>({
    queryKey: ["/api/memorials"],
    enabled: !!user,
  });

  const { data: memories, isLoading: memoriesLoading } = useQuery<MemorialMemory[]>({
    queryKey: ["/api/memorials", selectedMemorial?.id, "memories"],
    enabled: !!selectedMemorial,
  });

  const createMemorialMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/memorials", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/memorials"] });
      setIsCreatingMemorial(false);
      toast({ title: "Memorial created", description: "Your memorial has been created successfully." });
    },
  });

  const addMemoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/memorials/memories", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/memorials", selectedMemorial?.id, "memories"] });
      setIsAddingMemory(false);
      toast({ title: "Memory added", description: "Your memory has been added to the memorial." });
    },
  });

  const [memorialForm, setMemorialForm] = useState({
    name: "",
    relationship: "",
    dateOfBirth: "",
    dateOfDeath: "",
    description: "",
    isPublic: false,
  });

  const [memoryForm, setMemoryForm] = useState({
    title: "",
    content: "",
    memoryType: "story" as "story" | "photo" | "note",
  });

  const handleCreateMemorial = (e: React.FormEvent) => {
    e.preventDefault();
    createMemorialMutation.mutate({
      ...memorialForm,
      dateOfBirth: memorialForm.dateOfBirth ? new Date(memorialForm.dateOfBirth) : null,
      dateOfDeath: memorialForm.dateOfDeath ? new Date(memorialForm.dateOfDeath) : null,
    });
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemorial) return;
    addMemoryMutation.mutate({
      ...memoryForm,
      memorialId: selectedMemorial.id,
    });
  };

  if (memorialsLoading) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading memorials...</div>;
  }

  if (selectedMemorial) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setSelectedMemorial(null)}>
            ← Back to Memorials
          </Button>
          <Dialog open={isAddingMemory} onOpenChange={setIsAddingMemory}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Memory
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add a Memory</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddMemory} className="space-y-4">
                <div>
                  <Label htmlFor="memory-title">Memory Title</Label>
                  <Input
                    id="memory-title"
                    value={memoryForm.title}
                    onChange={(e) => setMemoryForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="A special moment..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="memory-content">Memory</Label>
                  <Textarea
                    id="memory-content"
                    value={memoryForm.content}
                    onChange={(e) => setMemoryForm(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Share your memory..."
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="memory-type">Memory Type</Label>
                  <select
                    id="memory-type"
                    value={memoryForm.memoryType}
                    onChange={(e) => setMemoryForm(prev => ({ ...prev, memoryType: e.target.value as any }))}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="story">Story</option>
                    <option value="note">Note</option>
                    <option value="photo">Photo Description</option>
                  </select>
                </div>
                <Button type="submit" className="w-full" disabled={addMemoryMutation.isPending}>
                  {addMemoryMutation.isPending ? "Adding..." : "Add Memory"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500" />
              {selectedMemorial.name}
            </CardTitle>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {selectedMemorial.relationship && (
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {selectedMemorial.relationship}
                </span>
              )}
              {selectedMemorial.dateOfBirth && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(selectedMemorial.dateOfBirth), 'MMM d, yyyy')}
                </span>
              )}
              {selectedMemorial.dateOfDeath && (
                <span>- {format(new Date(selectedMemorial.dateOfDeath), 'MMM d, yyyy')}</span>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">{selectedMemorial.description}</p>
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Memories ({memories?.length || 0})
              </h3>
              
              {memoriesLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading memories...</div>
              ) : memories?.length ? (
                <div className="space-y-3">
                  {memories.map((memory) => (
                    <Card key={memory.id} className="border-l-4 border-l-rose-200">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium">{memory.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {memory.memoryType}
                          </Badge>
                        </div>
                        {memory.content && (
                          <p className="text-sm text-muted-foreground mb-2">{memory.content}</p>
                        )}
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(memory.createdAt), 'PPp')}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No memories yet. Add the first memory to honor {selectedMemorial.name}.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Memorial Garden 🌹</h1>
          <p className="text-muted-foreground">Honor and remember your loved ones</p>
        </div>
        <Dialog open={isCreatingMemorial} onOpenChange={setIsCreatingMemorial}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Memorial
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a Memorial</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateMemorial} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={memorialForm.name}
                  onChange={(e) => setMemorialForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Their full name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="relationship">Relationship</Label>
                <Input
                  id="relationship"
                  value={memorialForm.relationship}
                  onChange={(e) => setMemorialForm(prev => ({ ...prev, relationship: e.target.value }))}
                  placeholder="Mother, father, friend, partner..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={memorialForm.dateOfBirth}
                    onChange={(e) => setMemorialForm(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="dateOfDeath">Date of Passing</Label>
                  <Input
                    id="dateOfDeath"
                    type="date"
                    value={memorialForm.dateOfDeath}
                    onChange={(e) => setMemorialForm(prev => ({ ...prev, dateOfDeath: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={memorialForm.description}
                  onChange={(e) => setMemorialForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Share what made them special..."
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMemorialMutation.isPending}>
                {createMemorialMutation.isPending ? "Creating..." : "Create Memorial"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {memorials?.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {memorials.map((memorial) => (
            <Card
              key={memorial.id}
              className="cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-rose-200"
              onClick={() => setSelectedMemorial(memorial)}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-500" />
                  {memorial.name}
                </CardTitle>
                {memorial.relationship && (
                  <Badge variant="secondary" className="w-fit">
                    {memorial.relationship}
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(memorial.dateOfBirth || memorial.dateOfDeath) && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {memorial.dateOfBirth && format(new Date(memorial.dateOfBirth), 'MMM d, yyyy')}
                      {memorial.dateOfBirth && memorial.dateOfDeath && ' - '}
                      {memorial.dateOfDeath && format(new Date(memorial.dateOfDeath), 'MMM d, yyyy')}
                    </div>
                  )}
                  {memorial.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {memorial.description}
                    </p>
                  )}
                  <div className="text-xs text-muted-foreground">
                    Created {format(new Date(memorial.createdAt), 'MMM d, yyyy')}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <Heart className="h-12 w-12 text-rose-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No memorials yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first memorial to honor someone special
            </p>
            <Button onClick={() => setIsCreatingMemorial(true)}>
              Create Memorial
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}