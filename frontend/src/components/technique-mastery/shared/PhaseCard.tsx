import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface PhaseCardProps {
  children: ReactNode;
  className?: string;
  isActive?: boolean;
}

export default function PhaseCard({ children, className = '', isActive = false }: PhaseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className={`
        bg-paper-aged border border-pencil-gray/20 rounded-sm p-6
        ${isActive ? 'ring-2 ring-blueprint-navy/20' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
}
