import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  color?: 'blue' | 'purple' | 'green' | 'pink' | 'yellow';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
}

export const NeonButton: React.FC<NeonButtonProps> = ({
  children,
  className,
  variant = 'primary',
  color = 'blue',
  size = 'md',
  glow = true,
  ...props
}) => {
  const colorMap = {
    blue: 'var(--color-neon-blue)',
    purple: 'var(--color-neon-purple)',
    green: 'var(--color-neon-green)',
    pink: 'var(--color-neon-pink)',
    yellow: 'var(--color-neon-yellow)',
  };

  const variants = {
    primary: `bg-opacity-20 border-2`,
    secondary: `bg-background-card border-none`,
    outline: `bg-transparent border-2`,
    ghost: `bg-transparent border-none`,
    danger: `bg-neon-red bg-opacity-20 border-2 border-neon-red`,
    success: `bg-neon-green bg-opacity-20 border-2 border-neon-green`,
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg font-bold',
    xl: 'px-10 py-5 text-xl font-black uppercase tracking-wider',
  };

  const selectedColor = colorMap[color as keyof typeof colorMap] || colorMap.blue;

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'relative rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden',
        variants[variant as keyof typeof variants],
        sizes[size as keyof typeof sizes],
        className
      )}
      style={{
        borderColor: variant === 'primary' || variant === 'outline' ? selectedColor : 'transparent',
        color: variant === 'ghost' ? 'white' : selectedColor,
        boxShadow: glow && (variant === 'primary' || variant === 'outline') 
          ? `0 0 15px ${selectedColor}33, inset 0 0 10px ${selectedColor}11` 
          : 'none'
      }}
      {...props}
    >
      {variant === 'primary' && (
        <div 
          className="absolute inset-0 opacity-10"
          style={{ backgroundColor: selectedColor }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};
