import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "Home", emoji: "🏠" },
  { href: "/journal", label: "Journal", emoji: "📝" },
  { href: "/timeline", label: "Timeline", emoji: "🌈" },
  { href: "/community", label: "Community", emoji: "🤗" },
  { href: "/resources", label: "Resources", emoji: "🆘" },
];

export default function Navigation() {
  const [location] = useLocation();
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <motion.nav 
      className="glass-card m-4 rounded-2xl border-0 shadow-xl"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <motion.div 
              className="flex items-center gap-3 cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="text-3xl emoji-bounce">🌈</div>
              <div>
                <h1 className="text-2xl font-bold rainbow-text">Healing Journey</h1>
                <p className="text-xs text-gray-500">Your path to peace ✨</p>
              </div>
            </motion.div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant={location === item.href ? "default" : "ghost"}
                    className={`flex items-center gap-2 ${
                      location === item.href 
                        ? "rainbow-gradient text-white" 
                        : "hover:bg-white/50"
                    }`}
                  >
                    <span className="text-lg">{item.emoji}</span>
                    {item.label}
                  </Button>
                </motion.div>
              </Link>
            ))}
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden sm:flex items-center gap-3">
                <img 
                  src={user.profileImageUrl || "https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?ixlib=rb-4.0.3&auto=format&fit=crop&w=32&h=32"} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover border-2 border-white/50"
                />
                <div className="text-sm">
                  <div className="font-medium">
                    {user.firstName || 'Beautiful Soul'} 💙
                  </div>
                  <div className="text-gray-500 text-xs">
                    Keep going strong ✨
                  </div>
                </div>
              </div>
            )}
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="border-white/50 hover:bg-white/50"
              >
                Logout 👋
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden mt-4 pt-4 border-t border-white/20">
          <div className="flex justify-center space-x-1 flex-wrap gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={location === item.href ? "default" : "ghost"}
                  size="sm"
                  className={`flex items-center gap-1 text-xs ${
                    location === item.href 
                      ? "rainbow-gradient text-white" 
                      : "hover:bg-white/50"
                  }`}
                >
                  <span>{item.emoji}</span>
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
