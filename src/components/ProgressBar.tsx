import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface ProgressBarProps {
  current: number;
  total: number;
  color?: string;
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  current, 
  total, 
  color = 'var(--color-neon-purple)',
  label
}) => {
  const percentage = Math.min(Math.max((current / total) * 100, 0), 100);

  return (
    <div className="w-full space-y-2">
      {label && (
        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-text-secondary">
          <span>{label}</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ 
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}66`
          }}
        />
      </div>
    </div>
  );
};
