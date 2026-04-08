import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  velocity: { x: number; y: number };
}

interface SuccessParticlesProps {
  trigger: number;
  color?: string;
}

export const SuccessParticles: React.FC<SuccessParticlesProps> = ({ 
  trigger, 
  color = '#00FF9D' 
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger === 0) return;

    const newParticles: Particle[] = [];
    const colors = [color, '#00E5FF', '#FFFF00', '#FFFFFF'];

    // Create a burst of particles
    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 * Math.random());
      const speed = 10 + Math.random() * 20;
      
      newParticles.push({
        id: Math.random(),
        x: 50, 
        y: 40, // Slightly higher than center for better visibility in quiz
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 10,
        velocity: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed
        }
      });
    }

    setParticles(prev => [...prev, ...newParticles]);

    const timer = setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 800);

    return () => clearTimeout(timer);
  }, [trigger, color]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ 
              left: `${p.x}%`, 
              top: `${p.y}%`, 
              opacity: 1, 
              scale: 0,
              boxShadow: `0 0 20px ${p.color}, 0 0 40px ${p.color}`
            }}
            animate={{ 
              left: `${p.x + p.velocity.x}%`, 
              top: `${p.y + p.velocity.y}%`, 
              opacity: 0,
              scale: [0, 1.5, 0],
              rotate: Math.random() * 720
            }}
            transition={{ duration: 0.8, ease: "backOut" }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '20%', // More geometric/star-like
              backgroundColor: p.color,
              transform: 'translate(-50%, -50%)'
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
