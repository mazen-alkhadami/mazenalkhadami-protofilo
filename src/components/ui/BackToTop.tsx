import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function BackToTop() {
  const { lang } = useLanguage();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleScrollTop}
          aria-label={lang === 'ar' ? 'العودة للأعلى' : 'Back to top'}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card fixed bottom-5 start-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full text-ink shadow-glass-hover transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#42D6B0] sm:start-6"
        >
          <svg
            viewBox="0 0 48 48"
            className="pointer-events-none absolute inset-0 h-12 w-12 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r="21"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="2.2"
            />
            <motion.circle
              cx="24"
              cy="24"
              r="21"
              fill="none"
              stroke="#42D6B0"
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{ pathLength: scrollYProgress }}
            />
          </svg>
          <ArrowUp className="relative z-10 h-4 w-4 text-[#1D3444] dark:text-[#42D6B0]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
