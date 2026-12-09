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
      // Smooth easeOutCubic curve for crisp numeric ramp
      const eased = 1 - Math.pow(1 - raw, 3);
      const nextPct = Math.round(eased * 100);
      setPercent(nextPct);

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
          {/* Soft radial Electric Mint aura */}
          <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#42D6B0]/20 blur-[90px]" />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Geometric M Monogram with SVG path drawing */}
            <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-[#42D6B0]/30 bg-[#1D3444]/40 shadow-emerald-glow">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-14 w-14"
              >
                <motion.path
                  d="M8 38V11.5L13.5 9L24 23.2L19.8 29L13.8 20.6V38H8Z"
                  stroke="#42D6B0"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, fillOpacity: 0 }}
                  animate={{ pathLength: 1, fillOpacity: 0.9 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  fill="#42D6B0"
                />
                <motion.path
                  d="M24 23.2L34.5 9L40 11.5V38H34.2V20.6L24 34.4L19.8 29L24 23.2Z"
                  stroke="#42D6B0"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, fillOpacity: 0 }}
                  animate={{ pathLength: 1, fillOpacity: 0.25 }}
                  transition={{
                    duration: 0.95,
                    delay: 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  fill="#42D6B0"
                />
              </svg>
            </div>

            {/* Brand Name */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`text-2xl font-black tracking-tight text-[#F1F4F6] sm:text-3xl ${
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
