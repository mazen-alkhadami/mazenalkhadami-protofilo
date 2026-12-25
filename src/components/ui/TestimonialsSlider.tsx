import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MessageSquarePlus, Quote, Star, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { ReviewItem } from '../../data/portfolio';
import { ReviewSubmissionForm } from './ReviewSubmissionForm';
import { SpotlightCard } from './SpotlightCard';

interface TestimonialsSliderProps {
  reviews: ReviewItem[];
  autoPlayMs?: number;
  showReviewButton?: boolean;
}

export function TestimonialsSlider({
  reviews,
  autoPlayMs = 4500,
  showReviewButton = false,
}: TestimonialsSliderProps) {
  const { lang, isRtl } = useLanguage();
  const reduceMotion = useReducedMotion();

  const [visibleCount, setVisibleCount] = useState(3);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  // Responsive cards-per-view (1 mobile, 2 tablet, 3 desktop)
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setVisibleCount(1);
      else if (w < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const maxIndex = Math.max(0, reviews.length - visibleCount);

  useEffect(() => {
    setIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const next = useCallback(() => {
    if (maxIndex === 0) return;
    setIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const prev = useCallback(() => {
    if (maxIndex === 0) return;
    setIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  useEffect(() => {
    if (paused || reduceMotion || maxIndex === 0) return;
    const timer = window.setInterval(next, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, maxIndex, next, autoPlayMs]);

  if (reviews.length === 0) return null;

  // Slide percentage: each step moves 1 card width (100% / visibleCount)
  const translatePercent = (index * 100) / visibleCount;
  const xPercent = isRtl ? translatePercent : -translatePercent;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {showReviewButton && (
        <div className="mb-4 flex justify-center">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors hover:border-[#42D6B0]/60 sm:text-sm"
          >
            <MessageSquarePlus className="h-4 w-4 text-[#42D6B0]" />
            <span>{lang === 'ar' ? 'أضف رأيك' : 'Leave a Review'}</span>
          </button>
        </div>
      )}
      {/* Viewport */}
      <div className="overflow-hidden py-2">
        <motion.div
          className="flex"
          animate={{ x: `${xPercent}%` }}
          transition={
            reduceMotion
              ? { duration: 0.15 }
              : { type: 'spring', stiffness: 260, damping: 30, mass: 0.85 }
          }
          drag={maxIndex > 0 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_e, info) => {
            const threshold = 45;
            if (isRtl) {
              if (info.offset.x > threshold) next();
              else if (info.offset.x < -threshold) prev();
            } else {
              if (info.offset.x < -threshold) next();
              else if (info.offset.x > threshold) prev();
            }
          }}
        >
          {reviews.map((review, idx) => {
            const rating = Math.max(1, Math.min(5, review.rating ?? 5));
            const initial = (review.n[lang] || 'M').trim().charAt(0).toUpperCase();

            return (
              <div
                key={`${review.n.en}-${idx}`}
                style={{ flex: `0 0 ${100 / visibleCount}%` }}
                className="min-w-0 px-2.5"
              >
                <SpotlightCard className="h-full p-6">
                  <figure className="flex h-full flex-col justify-between gap-5 text-start">
                    <div className="space-y-3.5">
                      {/* Top row: Rating stars + Quote badge */}
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5 text-[#42D6B0]"
                          aria-label={`${rating} / 5`}
                        >
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`h-3.5 w-3.5 ${
                                starIdx < rating
                                  ? 'fill-[#42D6B0] text-[#42D6B0]'
                                  : 'text-coolgray/30'
                              }`}
                            />
                          ))}
                        </div>

                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#42D6B0]/12 text-deep dark:text-[#42D6B0]">
                          <Quote className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <blockquote className="line-clamp-4 text-sm leading-relaxed text-coolgray sm:text-[15px]">
                        “{review[lang]}”
                      </blockquote>
                    </div>

                    {/* Footer: Avatar / Brand Logo + Client Info */}
                    <figcaption className="flex items-center gap-3 border-t border-hairline pt-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-hairline bg-canvas/85 dark:bg-[#101820]/70">
                        {review.avatarUrl ? (
                          <img
                            src={review.avatarUrl}
                            alt={review.n[lang]}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-black text-deep dark:text-[#42D6B0]">
                            {initial}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-ink">
                          {review.n[lang]}
                        </div>
                        <div className="truncate text-xs text-coolgray">
                          {review.r[lang]}
                        </div>
                      </div>
                    </figcaption>
                  </figure>
                </SpotlightCard>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Controls: Prev / Dots / Next */}
      {maxIndex > 0 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={isRtl ? next : prev}
            aria-label={isRtl ? 'التالي' : 'Previous'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition hover:border-[#42D6B0]/50 hover:text-[#42D6B0]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => {
              const active = dotIdx === index;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => setIndex(dotIdx)}
                  aria-label={`Slide ${dotIdx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    active
                      ? 'w-6 bg-[#42D6B0]'
                      : 'w-2 bg-coolgray/35 hover:bg-coolgray/60'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={isRtl ? prev : next}
            aria-label={isRtl ? 'السابق' : 'Next'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition hover:border-[#42D6B0]/50 hover:text-[#42D6B0]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Visitor Review Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#101820]/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-[#42D6B0]/30 bg-surface p-6 shadow-2xl dark:bg-[#1D3444]"
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <div>
                  <h3 className="text-lg font-black text-ink">
                    {lang === 'ar' ? 'شاركنا رأيك' : 'Share Your Review'}
                  </h3>
                  <p className="text-xs text-coolgray">
                    {lang === 'ar'
                      ? 'سيظهر تعليقك في الموقع بعد المراجعة والاعتماد'
                      : 'Your review will be published after a quick review'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-coolgray transition hover:border-[#42D6B0] hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ReviewSubmissionForm />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
