import { motion, useScroll, useSpring } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export function ScrollProgress() {
  const { isRtl } = useLanguage();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px]"
      style={{
        scaleX,
        transformOrigin: isRtl ? '100% 50%' : '0% 50%',
        background: 'linear-gradient(90deg, #1D3444 0%, #42D6B0 100%)',
      }}
    />
  );
}
