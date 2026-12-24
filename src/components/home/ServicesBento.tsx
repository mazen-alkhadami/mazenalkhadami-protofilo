import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Blocks,
  Bot,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Globe,
  Layers,
  Palette,
  Printer,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  BRAND_BENTO_DOMAINS,
  HOME_UI_COPY,
  type BentoIconName,
} from '../../data/homeExtras';
import { SectionHeader } from '../ui/SectionHeader';
import { SpotlightCard } from '../ui/SpotlightCard';
import { TiltCard } from '../ui/TiltCard';

interface ServicesBentoProps {
  onStartProject: (serviceId?: string) => void;
}

const BENTO_ICONS: Record<BentoIconName, typeof Globe> = {
  globe: Globe,
  smartphone: Smartphone,
  blocks: Blocks,
  bot: Bot,
  cpu: Cpu,
  palette: Palette,
  printer: Printer,
};

const SLIDE_ICONS = [Layers, TrendingUp, CheckCircle2] as const;

export function ServicesBento({ onStartProject }: ServicesBentoProps) {
  const { lang, t } = useLanguage();
  const ui = HOME_UI_COPY[lang];
  const reduceMotion = useReducedMotion();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleCard = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="py-12 sm:py-16">
      <SectionHeader align="center" title={t.expT} subtitle={t.expS} />

      <div
        className={`grid grid-cols-1 gap-4 md:grid-cols-12 ${
          expandedId ? 'items-start' : 'items-stretch'
        }`}
      >
        {BRAND_BENTO_DOMAINS.map((domain, index) => {
          const Icon = BENTO_ICONS[domain.icon];
          const isFeatured = Boolean(domain.featured);
          const isExpanded = expandedId === domain.id;

          return (
            <motion.div
              key={domain.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.48,
                delay: index * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={isExpanded ? 'md:col-span-12' : domain.colSpan}
            >
              <TiltCard>
                <SpotlightCard
                  layout={!reduceMotion}
                  glowHighlight={isFeatured}
                  className={`h-full p-6 ${
                    isFeatured
                      ? '!border-[#42D6B0]/50 !bg-[#101820] text-[#F1F4F6] shadow-emerald-glow dark:!bg-[#1D3444]'
                      : ''
                  }`}
                >
                <div className="flex h-full min-h-[156px] flex-col justify-between gap-4">
                  {/* Top row: Icon + Featured Pill + Circular Chevron */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                          isFeatured
                            ? 'border-[#42D6B0]/40 bg-[#101820]/65 text-[#42D6B0]'
                            : 'border-hairline bg-canvas/75 text-[#1D3444] dark:text-[#42D6B0]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {isFeatured && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#42D6B0]/40 bg-[#42D6B0]/15 px-3 py-1 text-xs font-bold text-[#42D6B0]">
                          <Sparkles className="h-3 w-3" />
                          <span>{ui.featuredDomain}</span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCard(domain.id)}
                      aria-expanded={isExpanded}
                      aria-label={
                        isExpanded ? ui.collapseDetails : ui.expandDetails
                      }
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isFeatured
                          ? 'border-[#42D6B0]/35 bg-[#101820]/50 text-[#F1F4F6] hover:border-[#42D6B0] hover:text-[#42D6B0]'
                          : 'border-hairline bg-canvas/75 text-ink hover:border-[#42D6B0] hover:text-[#1D3444] dark:hover:text-[#42D6B0]'
                      }`}
                    >
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.24 }}
                        className="inline-flex"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </motion.span>
                    </button>
                  </div>

                  {/* Title & crisp punchy subtitle */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleCard(domain.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleCard(domain.id);
                      }
                    }}
                    className="cursor-pointer focus-visible:rounded-xl"
                  >
                    <h3
                      className={`text-lg font-extrabold sm:text-xl ${
                        isFeatured ? 'text-[#F1F4F6]' : 'text-ink'
                      }`}
                    >
                      {domain.title[lang]}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        isFeatured ? 'text-[#F1F4F6]/80' : 'text-coolgray'
                      }`}
                    >
                      {domain.subtitle[lang]}
                    </p>
                  </div>

                  {/* Smooth Expandable Brand-Identity Visual Explainer Slides */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key="expanded"
                        initial={
                          reduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0, height: 0 }
                        }
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, height: 0 }
                        }
                        transition={{
                          duration: 0.34,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div
                          className={`space-y-4 border-t pt-4 ${
                            isFeatured
                              ? 'border-[#82939E]/25'
                              : 'border-hairline'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-bold tracking-wide ${
                                isFeatured ? 'text-[#42D6B0]' : 'text-deep dark:text-[#42D6B0]'
                              }`}
                            >
                              {ui.serviceOverviewLabel}
                            </span>
                            <span
                              dir="ltr"
                              className={`font-mono text-[11px] font-semibold ${
                                isFeatured ? 'text-[#F1F4F6]/65' : 'text-coolgray'
                              }`}
                            >
                              01 — 03
                            </span>
                          </div>

                          {/* 3 Unified Brand-Identity Visual Explainer Slides */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {domain.explainers.map((slide, slideIdx) => {
                              const SlideIcon =
                                SLIDE_ICONS[slideIdx] ?? CheckCircle2;
                              return (
                                <div
                                  key={slide.step}
                                  className={`relative overflow-hidden rounded-2xl border p-4 transition-transform duration-300 hover:-translate-y-0.5 ${
                                    isFeatured
                                      ? 'border-[#42D6B0]/25 bg-[#101820]/70 text-[#F1F4F6]'
                                      : 'border-[#1D3444]/12 bg-[#F1F4F6]/90 text-[#101820] dark:border-[#82939E]/20 dark:bg-[#101820]/70 dark:text-[#F1F4F6]'
                                  }`}
                                >
                                  {/* Subtle geometric arc graphic */}
                                  <svg
                                    viewBox="0 0 120 120"
                                    fill="none"
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -bottom-6 -end-6 h-24 w-24 opacity-20"
                                  >
                                    <circle
                                      cx="60"
                                      cy="60"
                                      r="44"
                                      stroke="#42D6B0"
                                      strokeWidth="1.5"
                                    />
                                    <circle
                                      cx="60"
                                      cy="60"
                                      r="26"
                                      stroke="#42D6B0"
                                      strokeWidth="1"
                                    />
                                  </svg>

                                  <div className="relative z-10 flex h-full flex-col gap-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                          isFeatured
                                            ? 'bg-[#42D6B0]/15 text-[#42D6B0]'
                                            : 'bg-[#1D3444]/10 text-[#1D3444] dark:bg-[#42D6B0]/15 dark:text-[#42D6B0]'
                                        }`}
                                      >
                                        <SlideIcon className="h-3 w-3" />
                                        <span>{slide.badge[lang]}</span>
                                      </span>
                                      <span
                                        dir="ltr"
                                        className="font-mono text-[11px] font-bold text-[#42D6B0]"
                                      >
                                        {slide.step}
                                      </span>
                                    </div>

                                    <h4
                                      className={`text-sm font-extrabold leading-snug ${
                                        isFeatured
                                          ? 'text-[#F1F4F6]'
                                          : 'text-[#101820] dark:text-[#F1F4F6]'
                                      }`}
                                    >
                                      {slide.headline[lang]}
                                    </h4>

                                    <p
                                      className={`text-xs leading-relaxed ${
                                        isFeatured
                                          ? 'text-[#F1F4F6]/75'
                                          : 'text-[#82939E]'
                                      }`}
                                    >
                                      {slide.body[lang]}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => onStartProject(domain.id)}
                              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition-transform hover:-translate-y-0.5 sm:text-sm ${
                                isFeatured
                                  ? 'bg-[#42D6B0] text-[#101820] shadow-emerald-glow'
                                  : 'btn-emerald-glow'
                              }`}
                            >
                              <span>{t.hire}</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </SpotlightCard>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
