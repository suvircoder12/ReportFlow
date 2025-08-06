import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
  emoji?: string;
  type: 'circle' | 'emoji';
}

const healingColors = [
  'rgba(147, 51, 234, 0.6)', // Purple
  'rgba(59, 130, 246, 0.6)', // Blue  
  'rgba(16, 185, 129, 0.6)', // Green
  'rgba(245, 158, 11, 0.6)', // Orange
  'rgba(236, 72, 153, 0.6)', // Pink
];

const healingEmojis = ['✨', '🌟', '💙', '🌿', '🕊️', '🌈', '💫', '🦋'];

export default function FloatingParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticle = (): Particle => {
      const isEmoji = Math.random() < 0.3; // 30% chance for emoji
      
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + 50,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -Math.random() * 2 - 0.5,
        size: isEmoji ? Math.random() * 20 + 10 : Math.random() * 6 + 2,
        color: healingColors[Math.floor(Math.random() * healingColors.length)],
        opacity: Math.random() * 0.8 + 0.2,
        life: 0,
        maxLife: Math.random() * 300 + 200,
        emoji: isEmoji ? healingEmojis[Math.floor(Math.random() * healingEmojis.length)] : undefined,
        type: isEmoji ? 'emoji' : 'circle',
      };
    };

    const updateParticle = (particle: Particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life++;

      // Gentle floating motion
      particle.x += Math.sin(particle.life * 0.01) * 0.5;
      particle.vy += Math.sin(particle.life * 0.005) * 0.02;

      // Fade out towards end of life
      const lifeRatio = particle.life / particle.maxLife;
      if (lifeRatio > 0.8) {
        particle.opacity *= 0.98;
      }

      return particle.life < particle.maxLife && particle.y > -50 && particle.opacity > 0.01;
    };

    const drawParticle = (particle: Particle) => {
      ctx.save();
      ctx.globalAlpha = particle.opacity;

      if (particle.type === 'emoji' && particle.emoji) {
        ctx.font = `${particle.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Add glow effect for emojis
        ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
        ctx.shadowBlur = 10;
        ctx.fillText(particle.emoji, particle.x, particle.y);
      } else {
        // Create gradient for circle particles
        const gradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, particle.size
        );
        gradient.addColorStop(0, particle.color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Add new particles occasionally
      if (Math.random() < 0.02) { // Reduced frequency for subtlety
        particlesRef.current.push(createParticle());
      }

      // Update and draw particles
      particlesRef.current = particlesRef.current
        .map(particle => {
          if (updateParticle(particle)) {
            drawParticle(particle);
            return particle;
          }
          return null;
        })
        .filter(Boolean) as Particle[];

      // Limit particle count for performance
      if (particlesRef.current.length > 50) {
        particlesRef.current = particlesRef.current.slice(-50);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    // Initialize
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Start animation
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ 
        background: 'transparent',
        mixBlendMode: 'normal',
      }}
    />
  );
}
