import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

const SESSION_KEY = 'mz_intro_seen';
const DURATION_MS = 1400;

export function Preloader() {
  const { lang } = useLanguage();
  const reduceMotion = useReducedMotion();

  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!visible) return;

    if (reduceMotion) {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setVisible(false);
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let rafId = 0;
    let finishTimer = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / DURATION_MS);
      const eased = 1 - Math.pow(1 - raw, 3);
      setPercent(Math.round(eased * 100));

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishTimer = window.setTimeout(() => {
          setVisible(false);
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mz-preloader"
          initial={{ y: 0 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#101820] px-6 text-[#F1F4F6]"
          aria-hidden="true"
        >
          {/* Soft radial Electric Mint ambient glow (blur-free) */}
          <div
            className="pointer-events-none absolute h-96 w-96 rounded-full"
            style={{
              background:
                'radial-gradient(closest-side, rgba(66,214,176,0.22), rgba(66,214,176,0.06) 55%, transparent 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Cinematic clip-path sweep reveal + luminous scale of official wordmark */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.92,
                clipPath: 'inset(0 100% 0 0)',
              }}
              animate={{
                opacity: 1,
                scale: 1,
                clipPath: 'inset(0 0% 0 0)',
              }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 flex items-center justify-center"
            >
              <img
                src="/images/brand/logo-full-dark.png"
                alt="MAZEN"
                className="h-14 w-auto object-contain sm:h-16"
              />
            </motion.div>

            {/* Brand Name */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`text-xl font-black tracking-tight text-[#F1F4F6] sm:text-2xl ${
                lang === 'ar' ? 'brand-name-ar' : ''
              }`}
            >
              {lang === 'ar' ? 'مازن الخضمي' : 'Mazen Alkhadami'}
            </motion.div>

            {/* Live percentage & Electric Mint progress hairline */}
            <div className="mt-6 flex w-52 flex-col items-center gap-2.5 sm:w-64">
              <span
                dir="ltr"
                className="font-mono text-xs font-bold tracking-widest text-[#42D6B0] tabular-nums"
              >
                {String(percent).padStart(2, '0')}%
              </span>
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#1D3444]">
                <div
                  className="h-full rounded-full bg-[#42D6B0] transition-[width] duration-75 ease-out"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
