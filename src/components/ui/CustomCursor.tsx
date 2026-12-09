import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, [data-cursor="pointer"]';

export function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Silky spring inertia trailing behind the native pointer
  const x = useSpring(mouseX, { stiffness: 380, damping: 28, mass: 0.4 });
  const y = useSpring(mouseY, { stiffness: 380, damping: 28, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enabled = finePointer && !reduceMotion;

  useEffect(() => {
    if (!enabled) return;

    const onMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - 16);
      mouseY.set(e.clientY - 16);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      setHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const onMouseLeave = () => {
      setVisible(false);
      setHovering(false);
      setPressed(false);
    };

    const onMouseDown = () => setPressed(true);
    const onMouseUp = () => setPressed(false);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const targetScale = pressed ? 0.85 : hovering ? 1.6 : 1;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: targetScale,
      }}
      transition={{
        opacity: { duration: 0.16 },
        scale: { type: 'spring', stiffness: 420, damping: 26 },
      }}
      className={`pointer-events-none fixed left-0 top-0 z-[150] h-8 w-8 rounded-full border transition-colors duration-150 ${
        hovering
          ? 'border-[#42D6B0]/85 bg-[#42D6B0]/15 shadow-[0_0_24px_rgba(66,214,176,0.38)]'
          : 'border-[#42D6B0]/65 bg-transparent shadow-[0_0_16px_rgba(66,214,176,0.24)]'
      }`}
    />
  );
}
