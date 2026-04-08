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

interface CorrectAnswerBurstProps {
  trigger: number;
  color?: string;
}

export const CorrectAnswerBurst: React.FC<CorrectAnswerBurstProps> = ({ 
  trigger, 
  color = '#00E5FF' 
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger === 0) return;

    const newParticles: Particle[] = [];
    const colors = [color, '#FFFFFF', '#00FF9D'];

    // Create a very focused burst
    for (let i = 0; i < 25; i++) {
      const angle = (Math.PI * 2 * Math.random());
      const speed = 8 + Math.random() * 12;
      
      newParticles.push({
        id: Math.random(),
        x: 50, 
        y: 45, // Focused near the question/answer area
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 6,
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
    <div className="fixed inset-0 pointer-events-none z-[110] overflow-hidden">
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
              scale: [0, 1.2, 0],
              rotate: Math.random() * 360
            }}
            transition={{ duration: 0.8, ease: "circOut" }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '2px', // Square/Diamond particles for a different look
              backgroundColor: p.color,
              transform: 'translate(-50%, -50%) rotate(45deg)'
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
