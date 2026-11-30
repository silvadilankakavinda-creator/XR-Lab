import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: 'div' | 'section' | 'article' | 'aside';
  delay?: number;
};

export default function Reveal({ children, className, id, as = 'div', delay = 0 }: Props) {
  const reduced = useReducedMotion();
  const props = {
    className,
    id,
    initial: reduced ? false : { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.08 },
    transition: { duration: 0.62, delay, ease: [0.2, 0.7, 0.2, 1] as [number, number, number, number] },
    children,
  };
  if (as === 'section') return <motion.section {...props} />;
  if (as === 'article') return <motion.article {...props} />;
  if (as === 'aside') return <motion.aside {...props} />;
  return <motion.div {...props} />;
}
