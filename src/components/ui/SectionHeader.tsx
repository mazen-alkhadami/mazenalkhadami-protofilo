import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  align?: 'start' | 'center';
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  eyebrow,
  align = 'center',
  action,
  className = '',
}: SectionHeaderProps) {
  const reduceMotion = useReducedMotion();
  const isCenter = align === 'center';

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`mb-10 flex flex-col gap-4 ${
        isCenter
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between'
      } ${className}`}
    >
      <div className={isCenter ? 'flex flex-col items-center' : ''}>
        {eyebrow && (
          <span className="mb-2 inline-block text-xs font-bold uppercase tracking-wider text-deep dark:text-mint">
            {eyebrow}
          </span>
        )}
        <h2 className="text-3xl font-black text-ink sm:text-4xl lg:text-[2.6rem]">
          {title}
        </h2>
        <div
          aria-hidden="true"
          className={`mt-3 h-[3px] w-12 rounded-full bg-gradient-to-r from-[#1D3444] to-[#42D6B0] dark:from-[#42D6B0] dark:to-[#42D6B0] ${
            isCenter ? 'mx-auto' : ''
          }`}
        />
        {subtitle && (
          <p
            className={`mt-3.5 max-w-2xl text-base text-coolgray sm:text-lg ${
              isCenter ? 'mx-auto' : ''
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}
