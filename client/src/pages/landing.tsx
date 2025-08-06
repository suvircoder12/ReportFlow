import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FloatingParticles } from "@/components/floating-particles";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Landing() {
  // Landing page is now public - no login required

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FloatingParticles />

      <div className="relative z-10 container mx-auto px-4 py-20">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-7xl font-bold serene-text mb-6 fade-in-up">
            🌿 Healing Journey
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto fade-in-up">
            A gentle and serene grief support platform designed to guide you through your healing journey with compassion, community, and peaceful hope 🕊️✨
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link href="/timeline">
              <Button
                size="lg"
                className="serene-gradient text-white text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Begin Your Healing Journey 🌱
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="grid md:grid-cols-3 gap-8 mb-16"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Card className="glass-card border-0 hover:scale-105 transition-transform duration-300">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl mb-2">
                <span className="text-4xl block mb-3">📝</span>
                Personal Journal
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">
                Express your emotions with our gentle journaling system. Track your moods and celebrate small victories 😌💛
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 hover:scale-105 transition-transform duration-300">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl mb-2">
                <span className="text-4xl block mb-3">⏰</span>
                Healing Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">
                Visualize your healing progress with our peaceful timeline featuring gentle milestones and thoughtful encouragement 🌸🤗
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 hover:scale-105 transition-transform duration-300">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl mb-2">
                <span className="text-4xl block mb-3">🤗</span>
                Safe Community
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">
                Connect anonymously with others on similar journeys. Share stories and receive gentle support 💛🌿
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Beautiful Stats */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="grid md:grid-cols-4 gap-8">
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold serene-text">10,000+</div>
              <div className="text-muted-foreground">Healing Journeys Supported 🌱</div>
            </div>
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold serene-text">24/7</div>
              <div className="text-muted-foreground">Crisis Support Available 🤗</div>
            </div>
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold serene-text">95%</div>
              <div className="text-muted-foreground">Feel More Hopeful 💛</div>
            </div>
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold serene-text">Safe</div>
              <div className="text-muted-foreground">Anonymous Sharing 🕊️</div>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          <div className="glass-card p-8 rounded-2xl max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold serene-text mb-4">
              You Don't Have to Walk This Path Alone 💛
            </h2>
            <p className="text-lg text-muted-foreground mb-6">
              Join our supportive community where healing happens one step at a time, surrounded by peaceful hope and gentle understanding 🌿✨
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link href="/timeline">
                <Button
                  size="lg"
                  className="serene-gradient text-white text-lg px-8 py-3 rounded-full"
                >
                  Start Healing Today 🌸
                </Button>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
