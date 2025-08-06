import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { CrisisResource } from "@shared/schema";

const resourceCategories = [
  { 
    category: "hotline", 
    emoji: "📞", 
    name: "Crisis Hotlines", 
    description: "24/7 support when you need it most",
    color: "bg-red-100 text-red-800"
  },
  { 
    category: "therapy", 
    emoji: "🧠", 
    name: "Therapy & Counseling", 
    description: "Professional mental health support",
    color: "bg-blue-100 text-blue-800"
  },
  { 
    category: "support_group", 
    emoji: "🤝", 
    name: "Support Groups", 
    description: "Connect with others who understand",
    color: "bg-green-100 text-green-800"
  },
  { 
    category: "online", 
    emoji: "💻", 
    name: "Online Resources", 
    description: "Digital tools and information",
    color: "bg-purple-100 text-purple-800"
  },
  { 
    category: "books", 
    emoji: "📚", 
    name: "Books & Guides", 
    description: "Educational resources for healing",
    color: "bg-yellow-100 text-yellow-800"
  },
  { 
    category: "meditation", 
    emoji: "🧘", 
    name: "Mindfulness & Meditation", 
    description: "Peaceful practices for healing",
    color: "bg-indigo-100 text-indigo-800"
  }
];

export default function Resources() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Don't redirect - resources should be available to everyone
  const { data: resources, isLoading: resourcesLoading } = useQuery<CrisisResource[]>({
    queryKey: ["/api/crisis-resources"],
    retry: false,
  });

  if (resourcesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="rainbow-shimmer w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="rainbow-text font-semibold">Loading support resources... 🆘✨</p>
        </div>
      </div>
    );
  }

  // Group resources by category
  const resourcesByCategory = resources?.reduce((acc, resource) => {
    if (!acc[resource.category]) {
      acc[resource.category] = [];
    }
    acc[resource.category].push(resource);
    return acc;
  }, {} as Record<string, CrisisResource[]>) || {};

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
            Support Resources 🆘
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            You don't have to face this alone. Help is always available 💙✨
          </p>
          
          {/* Emergency Notice */}
          <motion.div
            className="max-w-2xl mx-auto"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="glass-card border-2 border-red-200 bg-red-50/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="text-3xl">🚨</span>
                  <h2 className="text-xl font-bold text-red-800">
                    Crisis Support Available 24/7
                  </h2>
                </div>
                <p className="text-red-700 mb-4">
                  If you're having thoughts of self-harm or suicide, please reach out immediately:
                </p>
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📞</span>
                    <div>
                      <strong>National Suicide Prevention Lifeline:</strong>
                      <div className="text-lg font-bold">988</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">💬</span>
                    <div>
                      <strong>Crisis Text Line:</strong>
                      <div>Text HOME to 741741</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Resource Categories */}
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {resourceCategories.map((category) => (
            <Card key={category.category} className="glass-card border-0 hover:scale-105 transition-transform duration-300">
              <CardHeader className="text-center">
                <CardTitle className="flex flex-col items-center gap-2">
                  <span className="text-4xl">{category.emoji}</span>
                  <div>
                    <h3 className="text-lg">{category.name}</h3>
                    <p className="text-sm text-gray-600 font-normal">
                      {category.description}
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <Badge variant="secondary" className={category.color}>
                  {resourcesByCategory[category.category]?.length || 0} resources
                </Badge>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Detailed Resources */}
        <motion.div
          className="space-y-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          {resourceCategories.map((category) => {
            const categoryResources = resourcesByCategory[category.category] || [];
            
            if (categoryResources.length === 0) return null;
            
            return (
              <div key={category.category}>
                <h2 className="text-2xl font-bold rainbow-text mb-4 flex items-center gap-3">
                  <span className="text-3xl">{category.emoji}</span>
                  {category.name}
                </h2>
                
                <div className="grid md:grid-cols-2 gap-4">
                  {categoryResources.map((resource) => (
                    <Card key={resource.id} className="glass-card border-0 hover:scale-[1.02] transition-transform duration-300">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                          <span className="text-2xl">{resource.emoji}</span>
                          <div className="flex-1">
                            <h3 className="text-lg">{resource.title}</h3>
                            <Badge variant="secondary" className={category.color}>
                              {category.name}
                            </Badge>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4">
                          {resource.description}
                        </p>
                        
                        <div className="space-y-2">
                          {resource.phoneNumber && (
                            <div className="flex items-center gap-2">
                              <span className="text-lg">📞</span>
                              <a 
                                href={`tel:${resource.phoneNumber}`}
                                className="text-blue-600 hover:text-blue-700 font-medium"
                              >
                                {resource.phoneNumber}
                              </a>
                            </div>
                          )}
                          
                          {resource.website && (
                            <div className="flex items-center gap-2">
                              <span className="text-lg">🌐</span>
                              <a 
                                href={resource.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-700 font-medium"
                              >
                                Visit Website
                              </a>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-4 flex gap-2">
                          {resource.phoneNumber && (
                            <Button
                              size="sm"
                              className="rainbow-gradient text-white flex-1"
                              onClick={() => window.open(`tel:${resource.phoneNumber}`)}
                            >
                              Call Now 📞
                            </Button>
                          )}
                          {resource.website && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={() => window.open(resource.website, '_blank')}
                            >
                              Visit Site 🌐
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Self-Care Tips */}
        <motion.div
          className="mt-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-center text-2xl rainbow-text">
                <span className="text-3xl block mb-2">🌿</span>
                Self-Care Reminders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="text-center p-4">
                  <span className="text-3xl block mb-2">💧</span>
                  <h3 className="font-semibold mb-2">Stay Hydrated</h3>
                  <p className="text-sm text-gray-600">
                    Drink water regularly. Your body needs care while you heal.
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <span className="text-3xl block mb-2">🛌</span>
                  <h3 className="font-semibold mb-2">Rest Well</h3>
                  <p className="text-sm text-gray-600">
                    Sleep is healing. Allow yourself the rest you need.
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <span className="text-3xl block mb-2">🤗</span>
                  <h3 className="font-semibold mb-2">Reach Out</h3>
                  <p className="text-sm text-gray-600">
                    You're not alone. Friends, family, and professionals are here to help.
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <span className="text-3xl block mb-2">🌱</span>
                  <h3 className="font-semibold mb-2">Take Small Steps</h3>
                  <p className="text-sm text-gray-600">
                    Healing isn't linear. Every small step forward counts.
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <span className="text-3xl block mb-2">💙</span>
                  <h3 className="font-semibold mb-2">Be Gentle</h3>
                  <p className="text-sm text-gray-600">
                    Treat yourself with the same kindness you'd show a good friend.
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <span className="text-3xl block mb-2">✨</span>
                  <h3 className="font-semibold mb-2">Find Hope</h3>
                  <p className="text-sm text-gray-600">
                    Even in darkness, there are moments of light. Look for them.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer Message */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <Card className="glass-card border-0 max-w-2xl mx-auto">
            <CardContent className="p-8">
              <span className="text-4xl block mb-4">🌈</span>
              <h3 className="text-2xl font-bold rainbow-text mb-4">
                You Are Stronger Than You Know
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Seeking help is a sign of strength, not weakness. Every resource you explore, every connection you make, and every step you take toward healing is an act of courage. Your journey matters, and you deserve all the support and love in the world 💙✨
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
