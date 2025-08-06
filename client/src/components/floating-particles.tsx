import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  emoji: string;
  duration: number;
}

export function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);

  const healingEmojis = ["🌸", "🦋", "🌿", "✨", "🕊️", "🌙", "💫", "🤗"];

  useEffect(() => {
    const createParticle = () => ({
      id: Math.random(),
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 20 + 15,
      emoji: healingEmojis[Math.floor(Math.random() * healingEmojis.length)],
      duration: Math.random() * 10 + 8,
    });

    const initialParticles = Array.from({ length: 8 }, createParticle);
    setParticles(initialParticles);

    const interval = setInterval(() => {
      setParticles(prevParticles => {
        const newParticles = [...prevParticles];
        const randomIndex = Math.floor(Math.random() * newParticles.length);
        newParticles[randomIndex] = createParticle();
        return newParticles;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute opacity-30 floating-animation"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            fontSize: `${particle.size}px`,
            animationDuration: `${particle.duration}s`,
          }}
        >
          {particle.emoji}
        </div>
      ))}
    </div>
  );
}