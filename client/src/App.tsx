import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Journal from "@/pages/journal";
import Timeline from "@/pages/timeline";
import Community from "@/pages/community";
import Resources from "@/pages/resources";
import AuthPage from "@/pages/auth-page";
import { FloatingParticles } from "@/components/floating-particles";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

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

  return (
    <Switch>
      <Route path="/" component={isAuthenticated ? Home : Landing} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/timeline" component={Timeline} />
      <Route path="/community" component={Community} />
      <Route path="/resources" component={Resources} />
      {isAuthenticated && <Route path="/journal" component={Journal} />}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="relative min-h-screen">
          <FloatingParticles />
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
