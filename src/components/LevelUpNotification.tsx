import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Star } from 'lucide-react';

interface LevelUpNotificationProps {
  level: number;
  trigger: number;
}

export const LevelUpNotification: React.FC<LevelUpNotificationProps> = ({ level, trigger }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setShow(true);
    const timer = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(timer);
  }, [trigger]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 20, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[300] w-[90%] max-w-xs"
        >
          <div className="bg-background-card border-2 border-neon-yellow p-4 rounded-2xl flex items-center gap-4 shadow-[0_0_20px_rgba(255,215,0,0.3)] neon-glow-yellow overflow-hidden relative">
            <div className="absolute -right-4 -top-4 text-neon-yellow/10">
              <Zap size={80} />
            </div>
            
            <div className="w-12 h-12 bg-neon-yellow/20 rounded-xl flex items-center justify-center border border-neon-yellow shrink-0">
              <Star size={24} className="text-neon-yellow fill-neon-yellow" />
            </div>
            
            <div className="flex-1">
              <h4 className="text-sm font-black text-white uppercase tracking-tighter italic">Nível Subiu!</h4>
              <p className="text-2xl font-black text-neon-yellow leading-none">NÍVEL {level}</p>
            </div>
            
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-neon-yellow"
            >
              <Zap size={20} />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
