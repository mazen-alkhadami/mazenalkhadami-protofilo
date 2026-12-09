import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface AnimatedCounterProps {
  value: string;
  className?: string;
}

function parseStatValue(raw: string): {
  prefix: string;
  target: number;
  suffix: string;
} {
  const match = raw.match(/^([^0-9]*)(\d+)(.*)$/);
  if (!match) {
    return { prefix: '', target: 0, suffix: raw };
  }
  return {
    prefix: match[1] ?? '',
    target: Number.parseInt(match[2], 10),
    suffix: match[3] ?? '',
  };
}

export function AnimatedCounter({
  value,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const parsed = useMemo(() => parseStatValue(value), [value]);
  const [displayValue, setDisplayValue] = useState<number>(
    reduceMotion ? parsed.target : 0,
  );

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(parsed.target);
      return;
    }
    if (!isInView) return;

    const controls = animate(0, parsed.target, {
      duration: 1.35,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [isInView, parsed.target, reduceMotion]);

  return (
    <span
      ref={ref}
      dir="ltr"
      className={`inline-block tabular-nums ${className}`}
    >
      {parsed.prefix}
      {displayValue}
      {parsed.suffix}
    </span>
  );
}
