import { useEffect, useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

const ITEMS = {
  ar: [
    'هويات بصرية',
    'تطوير مواقع',
    'تطبيقات جوال',
    'واجهات UI/UX',
    'أنظمة برمجية',
    'تصميم إعلاني',
  ],
  en: [
    'Brand Identities',
    'Web Development',
    'Mobile Apps',
    'UI/UX Design',
    'Software Systems',
    'Graphic Design',
  ],
} as const;

function wrapRange(min: number, max: number, v: number): number {
  const range = max - min;
  if (range <= 0) return 0;
  return ((((v - min) % range) + range) % range) + min;
}

export function ScrollVelocityMarquee() {
  const { lang } = useLanguage();
  const reduceMotion = useReducedMotion();

  const copyRef = useRef<HTMLDivElement>(null);
  const copyWidthRef = useRef<number>(0);

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4.5], {
    clamp: false,
  });

  const directionFactor = useRef<number>(1);
  const baseVelocityPx = -48; // pixels per second

  useEffect(() => {
    const el = copyRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.offsetWidth;
      if (w > 0) {
        copyWidthRef.current = w;
        baseX.set(wrapRange(-w, 0, baseX.get()));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lang, baseX]);

  useAnimationFrame((_, delta) => {
    if (reduceMotion) return;
    const width = copyWidthRef.current;
    if (width <= 0) return;

    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }

    let moveBy = directionFactor.current * baseVelocityPx * (delta / 1000);
    moveBy += directionFactor.current * moveBy * Math.min(4, Math.abs(vf));

    baseX.set(wrapRange(-width, 0, baseX.get() + moveBy));
  });

  const x = useTransform(baseX, (v) => `${v}px`);
  const list = ITEMS[lang];

  return (
    <div
      dir="ltr"
      className="relative select-none overflow-hidden border-y border-[#82939E]/15 bg-white/60 py-4 dark:bg-[#101820]/60"
      style={{
        width: '100vw',
        marginLeft: 'calc(50% - 50vw)',
        marginRight: 'calc(50% - 50vw)',
        direction: 'ltr',
        maskImage:
          'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)',
      }}
    >
      <motion.div
        style={reduceMotion ? undefined : { x }}
        className="flex w-max flex-nowrap items-center justify-start will-change-transform"
      >
        {[0, 1, 2, 3, 4, 5].map((copyIdx) => (
          <div
            key={copyIdx}
            ref={copyIdx === 0 ? copyRef : undefined}
            aria-hidden={copyIdx > 0 || undefined}
            className="flex shrink-0 items-center gap-10 pr-10"
          >
            {list.map((label, itemIdx) => (
              <div
                key={`${copyIdx}-${itemIdx}`}
                className="flex shrink-0 items-center gap-10"
              >
                <span
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className="whitespace-nowrap text-xs font-extrabold tracking-wide text-[#1D3444] dark:text-[#F1F4F6]/90 sm:text-sm"
                >
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#42D6B0]"
                />
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
