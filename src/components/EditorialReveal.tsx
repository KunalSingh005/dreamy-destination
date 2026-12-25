import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface EditorialRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function EditorialReveal({
  children,
  delay = 0,
  className,
  y = 14,
}: EditorialRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.42, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
