import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Subject } from '@/src/types';
import { cn } from '@/src/lib/utils';

interface SubjectCardProps {
  subject: Subject;
  onClick: () => void;
  questionCount?: number;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({ subject, onClick, questionCount = 50 }) => {
  const IconComponent = (Icons as any)[subject.icone] || Icons.Book;

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="relative group cursor-pointer"
    >
      <div 
        className="absolute -inset-0.5 rounded-3xl opacity-20 group-hover:opacity-50 blur transition duration-300"
        style={{ backgroundColor: subject.cor }}
      />
      <div className="relative bg-background-card border border-white/10 rounded-3xl p-6 flex flex-col items-center gap-4 h-full">
        <div 
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-2"
          style={{ backgroundColor: `${subject.cor}22`, border: `2px solid ${subject.cor}` }}
        >
          <IconComponent size={32} style={{ color: subject.cor }} />
        </div>
        <h3 className="text-xl font-bold text-center">{subject.nome}</h3>
        <div className="mt-auto flex items-center gap-2 text-text-secondary text-sm">
          <Icons.Layers size={14} />
          <span>{questionCount} Perguntas</span>
        </div>
      </div>
    </motion.div>
  );
};
