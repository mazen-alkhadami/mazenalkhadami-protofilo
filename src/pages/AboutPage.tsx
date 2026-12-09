import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Quote,
  Sparkles,
} from 'lucide-react';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { TechBrandIcon } from '../components/ui/TechBrandIcon';
import { useLanguage } from '../context/LanguageContext';
import { CREATIVE_DESIGN_TECH } from '../data/homeExtras';
import { PHASE3_UI_COPY } from '../data/phase3Data';
import {
  CONFIG,
  REVIEWS,
  TECH,
  type NavRouteId,
} from '../data/portfolio';

interface AboutPageProps {
  onNavigate: (route: NavRouteId, focusSection?: 'design' | 'dev') => void;
  onStartProject: (serviceId?: string) => void;
}

export function AboutPage({ onNavigate, onStartProject }: AboutPageProps) {
  const { lang, t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const copy = PHASE3_UI_COPY[lang];
  const ab = copy.about;
  const allCategories = [...TECH, CREATIVE_DESIGN_TECH];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      {/* 1. Editorial Bio Hero */}
      <SectionHeader
        align="center"
        eyebrow={ab.eyebrow}
        title={t.aboutT}
        subtitle={t.aboutP}
      />

      <div className="-mt-6 mb-10 flex flex-wrap items-center justify-center gap-2.5">
        <span
          className={`glass-card inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-ink sm:text-sm ${
            lang === 'ar' ? 'brand-name-ar' : ''
          }`}
        >
          {lang === 'ar' ? 'مازن الخضمي' : 'Mazen Alkhadami'}
        </span>
        <span className="glass-card inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-coolgray sm:text-sm">
          <MapPin className="h-3.5 w-3.5 text-[#42D6B0]" />
          <span>{CONFIG.location[lang]}</span>
        </span>
      </div>

      {/* 2. Architectural Vision Quote Card */}
      <section className="mb-12">
        <SpotlightCard glowHighlight className="p-7 sm:p-10 lg:p-12">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#42D6B0]/35 bg-[#101820] text-[#42D6B0] dark:bg-[#1D3444]">
              <Quote className="h-5 w-5" />
            </span>

            <span className="text-xs font-extrabold uppercase tracking-wider text-deep dark:text-[#42D6B0]">
              {t.visT}
            </span>

            <blockquote className="mt-4 border-s-4 border-[#42D6B0] ps-5 text-start text-lg font-bold leading-relaxed text-ink sm:text-2xl">
              {t.visP}
            </blockquote>
          </div>
        </SpotlightCard>
      </section>

      {/* 3. KPI Stats Strip */}
      <section className="mb-14">
        <SpotlightCard className="p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-hairline lg:rtl:divide-x-reverse">
            {CONFIG.stats.map((stat) => (
              <div
                key={stat.en}
                className="flex flex-col items-center justify-center px-3 text-center"
              >
                <AnimatedCounter
                  value={stat.n}
                  className="gradient-text-brand text-3xl font-black sm:text-4xl"
                />
                <span className="mt-1 text-xs font-semibold text-coolgray sm:text-sm">
                  {stat[lang]}
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </section>

      {/* 4. 3 Editorial Pillars (q1/a1, q2/a2, q3/a3) */}
      <section className="mb-16">
        <SectionHeader
          align="center"
          title={ab.pillarsTitle}
          subtitle={ab.pillarsSubtitle}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {(
            [
              ['01', t.q1, t.a1],
              ['02', t.q2, t.a2],
              ['03', t.q3, t.a3],
            ] as const
          ).map(([num, question, answer], idx) => (
            <motion.div
              key={num}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <SpotlightCard className="h-full p-6 text-center">
                <span
                  dir="ltr"
                  className="gradient-text-brand font-sans-en text-3xl font-black"
                >
                  {num}
                </span>
                <h3 className="mt-3 text-lg font-extrabold text-ink">
                  {question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-coolgray">
                  {answer}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Categorized Tech & Graphic Design Stack with Real Brand Icons */}
      <section className="mb-16">
        <SectionHeader
          align="center"
          title={ab.techTitle}
          subtitle={ab.techSubtitle}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {allCategories.map((category) => (
            <SpotlightCard key={category.g.en} className="p-6">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-hairline pb-3">
                <h3 className="text-base font-extrabold text-ink sm:text-lg">
                  {category.g[lang]}
                </h3>
                <span
                  dir="ltr"
                  className="rounded-full border border-[#42D6B0]/30 bg-[#42D6B0]/10 px-2.5 py-0.5 font-mono text-xs font-bold text-deep dark:text-[#42D6B0]"
                >
                  {category.items.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {category.items.map(([label, slug]) => (
                  <div
                    key={label}
                    dir="ltr"
                    className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-canvas/75 px-3.5 py-2 text-xs font-bold text-ink transition-colors hover:border-[#42D6B0]/60 dark:bg-[#101820]/65 sm:text-sm"
                  >
                    <TechBrandIcon
                      slug={slug}
                      className="h-4 w-4 text-deep dark:text-[#42D6B0]"
                    />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* 6. Real Client Reviews */}
      {REVIEWS.length > 0 && (
        <section className="mb-16">
          <SectionHeader align="center" title={t.revT} subtitle={t.revS} />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {REVIEWS.map((review, idx) => (
              <SpotlightCard key={idx} className="p-6 text-center">
                <figure className="flex h-full flex-col items-center justify-between gap-5">
                  <div className="flex flex-col items-center space-y-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#42D6B0]/15 text-deep dark:text-[#42D6B0]">
                      <Quote className="h-4 w-4" />
                    </span>
                    <blockquote className="text-sm font-medium leading-relaxed text-ink sm:text-base">
                      “{review[lang]}”
                    </blockquote>
                  </div>
                  <figcaption className="w-full border-t border-hairline pt-3.5">
                    <div className="text-sm font-extrabold text-ink">
                      {review.n[lang]}
                    </div>
                    <div className="text-xs text-coolgray">
                      {review.r[lang]}
                    </div>
                  </figcaption>
                </figure>
              </SpotlightCard>
            ))}
          </div>
        </section>
      )}

      {/* 7. UNIQUE CLOSING CTA BOX: Partnership & Collaboration Card */}
      <SpotlightCard glowHighlight className="p-7 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 text-start lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#101820] px-3.5 py-1 text-xs font-bold text-[#42D6B0] dark:bg-[#1D3444]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{ab.partnerEyebrow}</span>
            </span>

            <h2 className="gradient-text-brand text-2xl font-black sm:text-3xl">
              {ab.partnerTitle}
            </h2>
            <p className="text-sm leading-relaxed text-coolgray sm:text-base">
              {ab.partnerSubtitle}
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-hairline bg-canvas/75 p-5 dark:bg-[#101820]/65 lg:col-span-5">
            <ul className="space-y-2.5">
              {ab.partnerPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-xs font-bold text-ink sm:text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#42D6B0]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onStartProject()}
                className="btn-emerald-glow inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
                <span>{ab.partnerPrimaryBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="btn-glass-outline inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold sm:text-sm"
              >
                <span>{ab.partnerSecondaryBtn}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
