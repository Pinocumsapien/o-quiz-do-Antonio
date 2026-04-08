import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Star, Zap } from 'lucide-react';
import { NeonButton } from './NeonButton';

interface LevelUpModalProps {
  level: number;
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, isOpen, onClose, studentName }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-background-dark/90 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.5, opacity: 0, rotate: 10 }}
            className="bg-background-card border-2 border-neon-yellow p-8 rounded-3xl w-full max-w-xs text-center relative overflow-hidden neon-glow-yellow"
          >
            {/* Background decorative elements */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute -top-10 -right-10 text-neon-yellow/10"
            >
              <Zap size={120} />
            </motion.div>
            
            <div className="relative z-10">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 bg-neon-yellow/20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-neon-yellow"
              >
                <Trophy size={40} className="text-neon-yellow" />
              </motion.div>
              
              <h2 className="text-3xl font-black text-white mb-2 uppercase italic tracking-tighter">
                NOVO NÍVEL!
              </h2>
              
              <div className="flex items-center justify-center gap-2 mb-6">
                <Star size={20} className="text-neon-yellow fill-neon-yellow" />
                <span className="text-5xl font-black text-neon-yellow neon-text-yellow">
                  {level}
                </span>
                <Star size={20} className="text-neon-yellow fill-neon-yellow" />
              </div>
              
              <p className="text-text-secondary font-bold mb-8 text-sm">
                Estás a tornar-te um mestre, {studentName}! Continua assim!
              </p>
              
              <NeonButton 
                className="w-full" 
                color="yellow" 
                onClick={onClose}
              >
                CONTINUAR
              </NeonButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
