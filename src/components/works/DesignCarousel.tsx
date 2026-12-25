import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import {
  PHASE3_UI_COPY,
  type DesignCarouselCategory,
  type DesignCategoryId,
  type DesignSlideItem,
} from '../../data/phase3Data';
import { SpotlightCard } from '../ui/SpotlightCard';

type FilterValue = 'all' | DesignCategoryId;

interface LightboxState {
  category: DesignCarouselCategory;
  index: number;
}

interface CategorySliderRowProps {
  category: DesignCarouselCategory;
  isRtl: boolean;
  lang: 'ar' | 'en';
  lightboxOpen: boolean;
  onOpenLightbox: (category: DesignCarouselCategory, index: number) => void;
}

const AUTOPLAY_MS = 4500;
const TICK_MS = 60;

function SlideVisual({
  slide,
  idx,
  lang,
  large,
}: {
  slide: DesignSlideItem;
  idx: number;
  lang: 'ar' | 'en';
  large?: boolean;
}) {
  if (slide.image) {
    if (large) {
      return (
        <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
          <img
            src={slide.image}
            alt={slide.title[lang]}
            loading="lazy"
            draggable={false}
            className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain shadow-md"
          />
        </div>
      );
    }
    return (
      <img
        src={slide.image}
        alt={slide.title[lang]}
        loading="lazy"
        draggable={false}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
      style={{
        background: `linear-gradient(135deg, ${slide.accentColors[0]} 0%, ${slide.accentColors[1]} 100%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-10 -top-10 h-44 w-44 rounded-full bg-[#42D6B0]/20 blur-3xl"
      />
      <span
        className={`inline-flex items-center justify-center rounded-2xl border border-[#F1F4F6]/25 bg-[#101820]/55 text-[#42D6B0] backdrop-blur-md ${
          large ? 'h-14 w-14' : 'h-8 w-8'
        }`}
      >
        <ImageIcon className={large ? 'h-6 w-6' : 'h-4 w-4'} />
      </span>
      {large && (
        <span
          dir="ltr"
          className="rounded-full border border-[#42D6B0]/35 bg-[#101820]/60 px-3 py-0.5 font-mono text-xs font-bold text-[#42D6B0]"
        >
          {String(idx + 1).padStart(2, '0')}
        </span>
      )}
    </div>
  );
}

function CategorySliderRow({
  category,
  isRtl,
  lang,
  lightboxOpen,
  onOpenLightbox,
}: CategorySliderRowProps) {
  const wk = PHASE3_UI_COPY[lang].works;
  const reduceMotion = useReducedMotion();
  const slides = category.slides;

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const elapsed = useRef(0);

  const paused = hovered || dragging || lightboxOpen || !!reduceMotion;

  const PrevArrowIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextArrowIcon = isRtl ? ChevronLeft : ChevronRight;

  const goTo = useCallback(
    (next: number, dir: 1 | -1) => {
      elapsed.current = 0;
      setProgress(0);
      setDirection(dir);
      setIndex((next + slides.length) % slides.length);
    },
    [slides.length],
  );

  const step = (dir: 1 | -1) => {
    if (slides.length === 0) return;
    goTo(index + dir, dir);
  };

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = window.setInterval(() => {
      elapsed.current += TICK_MS;
      if (elapsed.current >= AUTOPLAY_MS) {
        elapsed.current = 0;
        setProgress(0);
        setDirection(1);
        setIndex((prev) => (prev + 1) % slides.length);
      } else {
        setProgress((elapsed.current / AUTOPLAY_MS) * 100);
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  const slide = slides[index] ?? slides[0];
  if (!slide) return null;
  const sign = (isRtl ? -1 : 1) * direction;

  return (
    <SpotlightCard className="p-5 sm:p-7">
      {/* Editorial intro */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2 text-start">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/12 px-3 py-0.5 text-xs font-bold text-deep dark:text-[#42D6B0]">
              {category.label[lang]}
            </span>
            <span className="text-xs font-semibold text-coolgray">
              {slides.length} {wk.designsCountUnit}
            </span>
          </div>
          <h3 className="text-xl font-black text-ink sm:text-2xl">
            {category.intro.title[lang]}
          </h3>
          {category.intro.description[lang].trim().length > 0 && (
            <p className="text-sm leading-relaxed text-coolgray sm:text-[0.95rem]">
              {category.intro.description[lang]}
            </p>
          )}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-1 text-[11px] font-semibold text-coolgray">
          {paused ? (
            <Pause className="h-3 w-3 text-[#42D6B0]" />
          ) : (
            <Play className="h-3 w-3 text-[#42D6B0]" />
          )}
          <span>{wk.swipeHint}</span>
        </span>
      </div>

      {/* Main stage */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative overflow-hidden rounded-3xl border border-hairline bg-[#F1F4F6]/80 shadow-glass dark:bg-[#101820]/80"
      >
        <div className="relative h-[340px] overflow-hidden sm:h-[440px] lg:h-[520px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              style={{ touchAction: 'pan-y' }}
              onDragStart={() => setDragging(true)}
              onDragEnd={(_, info) => {
                setDragging(false);
                if (Math.abs(info.offset.x) > 60) {
                  const toNext = isRtl ? info.offset.x > 0 : info.offset.x < 0;
                  step(toNext ? 1 : -1);
                }
              }}
              onTap={() => onOpenLightbox(category, index)}
              initial={
                reduceMotion ? { opacity: 0 } : { opacity: 0, x: sign * 70 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, x: -sign * 70 }
              }
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 cursor-zoom-in"
            >
              <SlideVisual slide={slide} idx={index} lang={lang} large />
            </motion.div>
          </AnimatePresence>

          {/* Counter */}
          <span
            dir="ltr"
            className="glass-card pointer-events-none absolute start-4 top-4 z-10 rounded-full px-3 py-1 font-mono text-xs font-bold text-ink"
          >
            {String(index + 1).padStart(2, '0')} /{' '}
            {String(slides.length).padStart(2, '0')}
          </span>

          <span className="glass-card pointer-events-none absolute end-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full">
            <Maximize2 className="h-3.5 w-3.5 text-[#42D6B0]" />
          </span>

          {/* Frosted arrows */}
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={wk.prevSlide}
            className="glass-card absolute start-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink transition-transform hover:scale-105 hover:border-[#42D6B0]"
          >
            <PrevArrowIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={wk.nextSlide}
            className="glass-card absolute end-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink transition-transform hover:scale-105 hover:border-[#42D6B0]"
          >
            <NextArrowIcon className="h-5 w-5" />
          </button>

          {/* Mint progress hairline */}
          <div className="absolute inset-x-0 bottom-0 z-10 h-[3px] bg-[#101820]/15">
            <div
              className="h-full bg-[#42D6B0]"
              style={{ width: `${reduceMotion ? 0 : progress}%` }}
            />
          </div>
        </div>

      </div>

      {/* Thumbnail strip */}
      {slides.length > 1 && (
        <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {slides.map((thumb, idx) => {
            const isCurrent = idx === index;
            return (
              <button
                key={thumb.id}
                type="button"
                onClick={() => goTo(idx, idx > index ? 1 : -1)}
                aria-label={`${category.label[lang]} ${idx + 1}`}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-all duration-300 sm:h-16 sm:w-24 ${
                  isCurrent
                    ? 'border-[#42D6B0] opacity-100 ring-2 ring-[#42D6B0]/40'
                    : 'border-hairline opacity-60 hover:opacity-100'
                }`}
              >
                <SlideVisual slide={thumb} idx={idx} lang={lang} />
              </button>
            );
          })}
        </div>
      )}
    </SpotlightCard>
  );
}

export function DesignCarousel() {
  const { lang, isRtl } = useLanguage();
  const { designCategories } = usePortfolioData();
  const reduceMotion = useReducedMotion();
  const wk = PHASE3_UI_COPY[lang].works;

  const [filter, setFilter] = useState<FilterValue>('all');
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const visibleCategories =
    filter === 'all'
      ? designCategories
      : designCategories.filter((cat) => cat.id === filter);

  const openLightbox = useCallback(
    (category: DesignCarouselCategory, index: number) => {
      setLightbox({ category, index });
    },
    [],
  );

  const stepLightbox = useCallback((delta: 1 | -1) => {
    setLightbox((prev) => {
      if (!prev) return null;
      const len = prev.category.slides.length;
      return {
        ...prev,
        index: (prev.index + delta + len) % len,
      };
    });
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        stepLightbox(isRtl ? -1 : 1);
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(isRtl ? 1 : -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightbox, isRtl, stepLightbox]);

  const PrevArrowIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextArrowIcon = isRtl ? ChevronLeft : ChevronRight;
  const currentLightboxSlide =
    lightbox?.category.slides[lightbox.index] ?? null;

  return (
    <div className="space-y-8">
      {/* Top Filter Pills with "All" Active by Default */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="glass-card inline-flex flex-wrap items-center justify-center gap-1 rounded-full p-1.5">
          {(
            [
              { id: 'all' as const, label: wk.allCategoriesLabel },
              ...designCategories.map((c) => ({
                id: c.id,
                label: c.label[lang],
              })),
            ] as const
          ).map((pill) => {
            const isActive = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  isActive
                    ? 'text-[#42D6B0] dark:text-[#101820]'
                    : 'text-coolgray hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="designCategoryFilter"
                    transition={
                      reduceMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 z-0 rounded-full bg-[#101820] shadow-emerald-glow dark:bg-[#42D6B0]"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {pill.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Independent Stacked Sliders (or Filtered Category Slider) */}
      <div className="space-y-8">
        {visibleCategories.map((category) => (
          <CategorySliderRow
            key={category.id}
            category={category}
            isRtl={isRtl}
            lang={lang}
            lightboxOpen={lightbox?.category.id === category.id}
            onOpenLightbox={openLightbox}
          />
        ))}
      </div>

      {/* Full-Screen Lightbox Scoped to Clicked Category */}
      <AnimatePresence>
        {lightbox && currentLightboxSlide && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={currentLightboxSlide.title[lang]}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightbox(null);
            }}
            className="fixed inset-0 z-[105] flex items-center justify-center bg-[#101820]/90 p-3 backdrop-blur-xl sm:p-6"
          >
            <motion.div
              initial={
                reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
              }
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex max-h-[95vh] w-full max-w-[95vw] flex-col overflow-hidden rounded-3xl border border-[#42D6B0]/35 bg-[#101820] text-[#F1F4F6] shadow-glass-hover lg:max-w-6xl"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[#82939E]/20 px-5 py-3.5">
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <span className="rounded-full bg-[#42D6B0]/15 px-3 py-1 text-[#42D6B0]">
                    {lightbox.category.label[lang]}
                  </span>
                  <span dir="ltr" className="font-mono text-[#82939E]">
                    {String(lightbox.index + 1).padStart(2, '0')} /{' '}
                    {String(lightbox.category.slides.length).padStart(2, '0')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label={wk.closeLightbox}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#82939E]/30 bg-[#1D3444]/60 text-[#F1F4F6] transition-colors hover:border-[#42D6B0] hover:text-[#42D6B0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Lightbox Stage */}
              <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden p-3 sm:min-h-[440px] sm:p-5">
                {currentLightboxSlide.image ? (
                  <img
                    src={currentLightboxSlide.image}
                    alt={currentLightboxSlide.title[lang]}
                    className="h-auto max-h-[88vh] w-auto max-w-[92vw] rounded-xl object-contain"
                  />
                ) : (
                  <div
                    className="flex h-[340px] w-full flex-col items-center justify-center gap-4 p-8 text-center sm:h-[460px]"
                    style={{
                      background: `linear-gradient(135deg, ${currentLightboxSlide.accentColors[0]} 0%, ${currentLightboxSlide.accentColors[1]} 100%)`,
                    }}
                  >
                    <span className="inline-flex h-20 w-20 items-center justify-center rounded-3xl border border-[#F1F4F6]/25 bg-[#101820]/60 text-[#42D6B0]">
                      <ImageIcon className="h-9 w-9" />
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label={wk.prevSlide}
                  className="absolute start-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F1F4F6]/25 bg-[#101820]/70 text-[#F1F4F6] backdrop-blur-md transition-colors hover:border-[#42D6B0] hover:text-[#42D6B0]"
                >
                  <PrevArrowIcon className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label={wk.nextSlide}
                  className="absolute end-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F1F4F6]/25 bg-[#101820]/70 text-[#F1F4F6] backdrop-blur-md transition-colors hover:border-[#42D6B0] hover:text-[#42D6B0]"
                >
                  <NextArrowIcon className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
