import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Rainbow Background */}
      <div className="absolute inset-0 rainbow-gradient opacity-20"></div>
      
      {/* Floating Emojis */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 text-4xl"
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          🌅
        </motion.div>
        <motion.div
          className="absolute top-40 right-20 text-3xl"
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
        >
          🌈
        </motion.div>
        <motion.div
          className="absolute bottom-40 left-20 text-3xl"
          animate={{ y: [0, -25, 0] }}
          transition={{ duration: 6, repeat: Infinity, delay: 2 }}
        >
          💙
        </motion.div>
        <motion.div
          className="absolute top-60 left-1/3 text-2xl"
          animate={{ y: [0, -18, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, delay: 0.5 }}
        >
          ✨
        </motion.div>
        <motion.div
          className="absolute bottom-60 right-1/3 text-3xl"
          animate={{ y: [0, -22, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, delay: 1.5 }}
        >
          🌿
        </motion.div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-20">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-6xl md:text-8xl font-bold rainbow-text mb-6 fade-in-up">
            Healing Journey 🌈
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-3xl mx-auto fade-in-up">
            A vibrant and serene grief support platform designed to guide you through your healing journey with compassion, community, and colorful hope ✨💙
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={handleLogin}
              size="lg"
              className="rainbow-gradient text-white text-lg px-8 py-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300"
            >
              Begin Your Journey 🌅
            </Button>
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
              <p className="text-gray-600">
                Express your emotions with our emoji-enhanced journaling system. Track your moods and celebrate small victories 😌✨
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 hover:scale-105 transition-transform duration-300">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl mb-2">
                <span className="text-4xl block mb-3">🌈</span>
                Rainbow Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600">
                Visualize your healing progress with our colorful timeline featuring emoji milestones and gentle encouragement 🎉💪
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
              <p className="text-gray-600">
                Connect anonymously with others on similar journeys. Share stories and receive support with heart emojis 💖🌿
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
              <div className="text-3xl font-bold rainbow-text">10,000+</div>
              <div className="text-gray-600">Healing Journeys Supported 🌅</div>
            </div>
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold rainbow-text">24/7</div>
              <div className="text-gray-600">Crisis Support Available 🆘</div>
            </div>
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold rainbow-text">95%</div>
              <div className="text-gray-600">Feel More Hopeful ✨</div>
            </div>
            <div className="glass-card p-6 rounded-xl">
              <div className="text-3xl font-bold rainbow-text">Safe</div>
              <div className="text-gray-600">Anonymous Sharing 🔒</div>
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
            <h2 className="text-3xl font-bold rainbow-text mb-4">
              You Don't Have to Walk This Path Alone 💙
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Join our supportive community where healing happens one step at a time, surrounded by rainbow hope and gentle understanding 🌈✨
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={handleLogin}
                size="lg"
                className="rainbow-gradient text-white text-lg px-8 py-3 rounded-full"
              >
                Start Healing Today 🌿
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
