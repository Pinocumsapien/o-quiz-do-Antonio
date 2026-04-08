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

interface NeonParticlesProps {
  trigger: number;
  color?: string;
  count?: number;
  position?: { x: number; y: number }; // Percentage 0-100
}

export const NeonParticles: React.FC<NeonParticlesProps> = ({ 
  trigger, 
  color = '#00E5FF', 
  count = 20,
  position = { x: 50, y: 50 }
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger === 0) return;

    const newParticles: Particle[] = [];
    const colors = [color, '#9D4DFF', '#FF00E5', '#00FF9D', '#FFFF00'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * Math.random());
      const speed = 5 + Math.random() * 15;
      
      newParticles.push({
        id: Math.random(),
        x: position.x, 
        y: position.y,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2 + Math.random() * 8,
        velocity: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed
        }
      });
    }

    setParticles(prev => [...prev, ...newParticles]);

    const timer = setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 1000);

    return () => clearTimeout(timer);
  }, [trigger, count]);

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
              scale: 1,
              boxShadow: `0 0 15px ${p.color}, 0 0 30px ${p.color}`
            }}
            animate={{ 
              left: `${p.x + p.velocity.x}%`, 
              top: `${p.y + p.velocity.y}%`, 
              opacity: 0,
              scale: 0,
              rotate: 360
            }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: p.color,
              transform: 'translate(-50%, -50%)'
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
