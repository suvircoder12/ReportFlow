import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Home, BookOpen, Clock, Users, Heart, LogOut } from "lucide-react";
import type { User } from "@shared/schema";

export function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const typedUser = user as User | undefined;

  const navItems = [
    { href: "/", label: "Home", icon: Home, emoji: "🏠" },
    { href: "/journal", label: "Journal", icon: BookOpen, emoji: "📖" },
    { href: "/timeline", label: "Timeline", icon: Clock, emoji: "⏰" },
    { href: "/community", label: "Community", icon: Users, emoji: "🤝" },
    { href: "/resources", label: "Resources", icon: Heart, emoji: "💛" },
  ];

  return (
    <nav className="bg-card/80 backdrop-blur-sm border-b border-border/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-semibold serene-text">
              🌿 Healing Journey
            </Link>
            
            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={location === item.href ? "default" : "ghost"}
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <span>{item.emoji}</span>
                    {item.label}
                  </Button>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated && typedUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage 
                        src={typedUser.profileImageUrl || undefined} 
                        alt={typedUser.firstName || "User"} 
                      />
                      <AvatarFallback className="serene-gradient text-white text-sm">
                        {typedUser.firstName?.charAt(0) || typedUser.email?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuItem className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      Welcome, {typedUser.firstName || "there"} 🌸
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/api/logout" className="flex items-center gap-2 w-full">
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}