import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

export function TiltCard({ children, className = '' }: TiltCardProps) {
  const reduceMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  const mouseXRatio = useMotionValue(0.5);
  const mouseYRatio = useMotionValue(0.5);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const smoothX = useSpring(mouseXRatio, {
    stiffness: 260,
    damping: 24,
    mass: 0.5,
  });
  const smoothY = useSpring(mouseYRatio, {
    stiffness: 260,
    damping: 24,
    mass: 0.5,
  });

  // Subtle +/- 5deg tilt
  const rotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);

  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${glareX}% ${glareY}%, rgba(66, 214, 176, 0.16), rgba(255, 255, 255, 0.08) 42%, transparent 72%)`;

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enabled = finePointer && !reduceMotion;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    mouseXRatio.set(px);
    mouseYRatio.set(py);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseLeave = () => {
    mouseXRatio.set(0.5);
    mouseYRatio.set(0.5);
    glareX.set(50);
    glareY.set(50);
  };

  if (!enabled) {
    return <div className={`h-full ${className}`}>{children}</div>;
  }

  return (
    <div
      style={{ perspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group/tilt h-full ${className}`}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="relative h-full"
      >
        {children}

        {/* Specular glare sheen (pointer-events-none so links remain clickable) */}
        <motion.div
          aria-hidden="true"
          style={{ background: glareBg }}
          className="pointer-events-none absolute inset-0 z-20 rounded-3xl opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
        />
      </motion.div>
    </div>
  );
}
