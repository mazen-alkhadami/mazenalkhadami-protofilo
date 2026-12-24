import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  MessageCircle,
  PenTool,
  Plus,
  Quote,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CREATIVE_DESIGN_TECH,
  FAQ_ITEMS,
  HOME_UI_COPY,
  PROCESS_STEPS,
  type ProcessIconName,
} from '../data/homeExtras';
import { CONFIG, REVIEWS, TECH, type NavRouteId } from '../data/portfolio';
import { ConversionHub } from '../components/home/ConversionHub';
import { HeroLuminousBackdrop } from '../components/home/HeroLuminousBackdrop';
import { HeroTerminal } from '../components/home/HeroTerminal';
import { ServicesBento } from '../components/home/ServicesBento';
import { WhatsAppInquiryCard } from '../components/home/WhatsAppInquiryCard';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { LiveLocalTime } from '../components/ui/LiveLocalTime';
import { MagneticButton } from '../components/ui/MagneticButton';
import { ScrollVelocityMarquee } from '../components/ui/ScrollVelocityMarquee';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { TechBrandIcon } from '../components/ui/TechBrandIcon';
import { TiltCard } from '../components/ui/TiltCard';

interface HomePageProps {
  onNavigate: (route: NavRouteId, focusSection?: 'design' | 'dev') => void;
  onStartProject: (serviceId?: string) => void;
}

const PROCESS_ICONS: Record<ProcessIconName, typeof Compass> = {
  compass: Compass,
  'pen-tool': PenTool,
  cpu: Cpu,
  rocket: Rocket,
};

export function HomePage({ onNavigate, onStartProject }: HomePageProps) {
  const { lang, isRtl, t } = useLanguage();
  const ui = HOME_UI_COPY[lang];
  const reduceMotion = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    FAQ_ITEMS[0]?.id ?? null,
  );

  const cleanRole = t.role.replace(/\s*\p{Extended_Pictographic}\s*/gu, '').trim();
  const featuredProjects = CONFIG.projects.slice(0, 3);
  const allCategories = [...TECH, CREATIVE_DESIGN_TECH];
  const allTechItems = allCategories.flatMap((category) => category.items);
  const marqueeItems = [...allTechItems, ...allTechItems];

  const socialPills = [
    { href: CONFIG.github, label: 'GitHub', icon: Github },
    { href: CONFIG.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: CONFIG.instagram, label: 'Instagram', icon: Instagram },
    {
      href: `https://wa.me/${CONFIG.whatsapp}`,
      label: 'WhatsApp',
      icon: MessageCircle,
    },
  ];

  const fadeUp = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.55,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* 1. SYMMETRICAL CENTERED HERO WITH LUMINOUS KINETIC BACKDROP */}
      <section className="relative overflow-visible pb-12 pt-28 sm:pb-16 sm:pt-36">
        <HeroLuminousBackdrop />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          {/* Crisp compact availability pill + location */}
          <motion.div
            {...fadeUp(0)}
            className="mb-7 flex flex-wrap items-center justify-center gap-2.5"
          >
            <div className="glass-card inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[12px] font-medium text-ink sm:text-[13px]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#42D6B0] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#42D6B0]" />
              </span>
              <span>{ui.availability}</span>
            </div>

            <LiveLocalTime />
          </motion.div>

          {/* Commanding display name */}
          <motion.h1
            {...fadeUp(0.08)}
            className={`gradient-text-brand mb-4 text-[clamp(2.8rem,6.8vw,5.25rem)] font-black tracking-tight ${
              isRtl ? 'brand-name-ar leading-[1.15]' : 'leading-[1.05]'
            }`}
          >
            {isRtl ? 'مازن الخضمي' : 'Mazen Alkhadami'}
          </motion.h1>

          {/* Distinct role/title */}
          <motion.div
            {...fadeUp(0.14)}
            className="inline-flex items-center gap-2 text-[clamp(1.15rem,2.2vw,1.5rem)] font-semibold text-[#1D3444] dark:text-[#42D6B0]"
          >
            <Code2 className="h-5 w-5 text-[#42D6B0]" />
            <span>{cleanRole}</span>
          </motion.div>

          {/* Airy muted short tagline */}
          <motion.p
            {...fadeUp(0.19)}
            className="mb-8 mt-3 max-w-xl text-[0.98rem] font-normal leading-relaxed text-[#82939E] sm:text-[1.05rem]"
          >
            {t.tagline}
          </motion.p>

          {/* Centered Dual CTAs */}
          <motion.div
            {...fadeUp(0.24)}
            className="flex flex-wrap items-center justify-center gap-3.5"
          >
            <MagneticButton>
              <button
                type="button"
                onClick={() => onStartProject()}
                className="btn-emerald-glow inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold sm:text-base"
              >
                <Sparkles className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
                <span>{t.hire}</span>
              </button>
            </MagneticButton>

            <MagneticButton>
              <button
                type="button"
                onClick={() => onNavigate('works', 'dev')}
                className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold sm:text-base"
              >
                <span>{t.exploreBtn}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </MagneticButton>
          </motion.div>

          {/* Centered Social Pills */}
          <motion.div
            {...fadeUp(0.29)}
            className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
          >
            {socialPills.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm"
                >
                  <Icon className="h-4 w-4 text-[#42D6B0]" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </motion.div>

          {/* Centered Showcase / Terminal below */}
          <motion.div
            {...fadeUp(0.34)}
            className="mt-10 w-full max-w-2xl"
          >
            {CONFIG.photo ? (
              <div className="surface-card mx-auto max-w-sm overflow-hidden p-2">
                <img
                  src={CONFIG.photo}
                  alt={isRtl ? 'مازن الخضمي' : 'Mazen Alkhadami'}
                  className="aspect-square w-full rounded-2xl object-cover"
                />
              </div>
            ) : (
              <HeroTerminal />
            )}
          </motion.div>
        </div>
      </section>

      <ScrollVelocityMarquee />

      {/* 2. UNIFIED CENTERED ABOUT + ANIMATED KPI STATS CARD */}
      <section className="py-10 sm:py-14">
        <SpotlightCard glowHighlight className="p-7 text-center sm:p-10 lg:p-12">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-7">
            <div className="max-w-2xl space-y-3.5">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-deep dark:text-mint">
                {t.aboutPrevT}
              </span>
              <h2 className="text-2xl font-black text-ink sm:text-3xl lg:text-4xl">
                {t.aboutP}
              </h2>
              <p className="mx-auto max-w-2xl rounded-2xl border border-[#42D6B0]/30 bg-[#42D6B0]/10 px-5 py-3 text-sm font-semibold leading-relaxed text-ink dark:bg-[#101820]/50 sm:text-base">
                {t.visP}
              </p>
            </div>

            {/* 3 Q&A micro-pillars centered */}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
              {(
                [
                  [t.q1, t.a1],
                  [t.q2, t.a2],
                  [t.q3, t.a3],
                ] as const
              ).map(([question, answer]) => (
                <div
                  key={question}
                  className="rounded-2xl border border-hairline bg-canvas/65 p-4 text-center backdrop-blur-sm dark:bg-[#101820]/50"
                >
                  <h3 className="text-base font-extrabold text-ink">
                    {question}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-coolgray">
                    {answer}
                  </p>
                </div>
              ))}
            </div>

            {/* Integrated KPI stats row inside same card separated by hairline divider */}
            <div className="grid w-full grid-cols-2 gap-y-6 border-t border-hairline pt-7 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-hairline lg:rtl:divide-x-reverse">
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

            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
            >
              <span>{t.readMore}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </SpotlightCard>
      </section>

      {/* 3. ASYMMETRIC EXPANDABLE BENTO GRID (7 BRAND DOMAINS + EXPLAINERS) */}
      <ServicesBento onStartProject={onStartProject} />

      {/* 4. FEATURED PROJECTS SHOWCASE */}
      <section className="py-12 sm:py-16">
        <SectionHeader
          align="center"
          title={t.featT}
          subtitle={t.featS}
          action={
            <button
              type="button"
              onClick={() => onNavigate('works', 'dev')}
              className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
            >
              <span>{ui.viewAllProjects}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredProjects.map((project, index) => (
            <motion.article
              key={project.name}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full"
            >
              <TiltCard>
                <SpotlightCard className="group flex h-full flex-col">
                {/* Mini browser-window mockup header */}
                <div className="relative overflow-hidden border-b border-hairline bg-canvas/80">
                  <div className="flex items-center justify-between border-b border-hairline bg-surface-strong/80 px-3.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#42D6B0]" />
                      <span className="h-2 w-2 rounded-full bg-[#82939E]/60" />
                      <span className="h-2 w-2 rounded-full bg-[#1D3444]/40 dark:bg-[#F1F4F6]/30" />
                    </div>
                    <span
                      dir="ltr"
                      className="max-w-[140px] truncate rounded-md border border-hairline bg-canvas/70 px-2 py-0.5 font-mono text-[10px] text-coolgray"
                    >
                      {project.demo
                        ? project.demo
                            .replace(/^https?:\/\//, '')
                            .replace(/\/$/, '')
                        : project.name}
                    </span>
                  </div>

                  <div
                    className="relative flex h-44 items-center justify-center overflow-hidden p-5 transition-transform duration-500 group-hover:scale-[1.04]"
                    style={{
                      background: `linear-gradient(135deg, ${project.c1} 0%, ${project.c2} 100%)`,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl"
                    />
                    <span
                      dir="ltr"
                      className="relative z-10 rounded-xl border border-[#F1F4F6]/25 bg-[#101820]/75 px-4 py-2 text-center font-sans-en text-sm font-extrabold text-[#F1F4F6]"
                    >
                      {project.name}
                    </span>
                  </div>

                  {/* Corner live status pill */}
                  <span className="glass-card absolute bottom-3 start-3 z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-ink">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#42D6B0]" />
                    <span>{project.status[lang]}</span>
                  </span>
                </div>

                {/* Card body with normalized spacing and bottom-pinned footer */}
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <h3
                    dir="ltr"
                    className={`line-clamp-1 text-lg font-extrabold text-ink ${
                      isRtl ? 'text-right' : 'text-left'
                    }`}
                  >
                    {project.name}
                  </h3>
                  <p className="line-clamp-3 min-h-[4.5rem] text-sm leading-relaxed text-coolgray">
                    {project[lang]}
                  </p>

                  {/* Brand-aligned tech tags (capped at 4 + overflow pill) */}
                  <div className="flex min-h-[2.25rem] flex-wrap items-start gap-1.5 pt-1">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        dir="ltr"
                        className="rounded-full border border-[#42D6B0]/30 bg-[#42D6B0]/10 px-2.5 py-0.5 text-[11px] font-semibold text-deep dark:text-[#42D6B0]"
                      >
                        {tag}
                      </span>
                    ))}
                    {project.tags.length > 4 && (
                      <span
                        dir="ltr"
                        className="rounded-full border border-hairline bg-canvas/70 px-2.5 py-0.5 text-[11px] font-semibold text-coolgray"
                      >
                        +{project.tags.length - 4}
                      </span>
                    )}
                  </div>

                  {/* Separated footer actions pinned to bottom */}
                  {(project.demo || project.code) && (
                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
                      {project.demo && project.demo.startsWith('http') && (
                        <a
                          href={project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="btn-emerald-glow relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                        >
                          <span>{t.demo}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.code && project.code.startsWith('http') && (
                        <a
                          href={project.code}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="btn-glass-outline relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>{t.codeBtn}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </SpotlightCard>
              </TiltCard>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 5. INFINITE MASKED TECH + CREATIVE DESIGN MARQUEE */}
      <section className="py-12 sm:py-16">
        <SectionHeader title={t.techT} subtitle={t.techS} align="center" />

        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          {allCategories.map((category) => (
            <span
              key={category.g.en}
              className="rounded-full border border-hairline bg-surface px-3.5 py-1 text-xs font-semibold text-coolgray"
            >
              {category.g[lang]} ({category.items.length})
            </span>
          ))}
        </div>

        <div className="marquee-mask rounded-3xl border border-hairline bg-white/95 py-5 dark:bg-[#1D3444]/90">
          <div className="marquee-track gap-3.5 px-4">
            {marqueeItems.map(([label, slug], idx) => (
              <div
                key={`${label}-${idx}`}
                className="glass-card inline-flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-bold text-ink"
              >
                <TechBrandIcon
                  slug={slug}
                  className="h-4 w-4 text-deep dark:text-lightgray"
                />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW I WORK (4-STEP ARCHITECTURAL PROCESS) */}
      <section className="py-12 sm:py-16">
        <SectionHeader
          align="center"
          title={ui.processTitle}
          subtitle={ui.processSubtitle}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, index) => {
            const Icon = PROCESS_ICONS[step.icon];
            return (
              <motion.div
                key={step.number}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard className="h-full p-6 text-center">
                  <div className="mb-5 flex items-center justify-between">
                    <span
                      dir="ltr"
                      className="gradient-text-brand font-sans-en text-3xl font-black"
                    >
                      {step.number}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-canvas/75 text-deep dark:text-[#42D6B0]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-ink">
                    {step.title[lang]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-coolgray">
                    {step.description[lang]}
                  </p>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 7. SMOOTH ACCORDION FAQ */}
      <section className="py-12 sm:py-16">
        <SectionHeader
          title={ui.faqTitle}
          subtitle={ui.faqSubtitle}
          align="center"
        />

        <div className="mx-auto max-w-3xl space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqId === item.id;
            return (
              <SpotlightCard key={item.id} className="rounded-2xl">
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaqId((prev) => (prev === item.id ? null : item.id))
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start sm:px-6 sm:py-5"
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      dir="ltr"
                      className="font-mono text-xs font-bold text-[#42D6B0]"
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-base font-bold text-ink sm:text-lg">
                      {item.question[lang]}
                    </span>
                  </span>

                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? 'border-transparent bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]'
                        : 'border-hairline bg-canvas/75 text-ink'
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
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
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-hairline px-5 pb-5 pt-3.5 text-sm leading-relaxed text-coolgray sm:px-6 sm:text-base">
                        {item.answer[lang]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* 8. TESTIMONIALS (REVIEWS) */}
      {REVIEWS.length > 0 && (
        <section className="py-12 sm:py-16">
          <SectionHeader align="center" title={t.revT} subtitle={t.revS} />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {REVIEWS.map((review, idx) => (
              <SpotlightCard key={idx} className="p-6 text-center">
                <figure className="flex h-full flex-col items-center justify-between gap-5">
                  <div className="flex flex-col items-center space-y-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#42D6B0]/15 text-deep dark:text-[#42D6B0]">
                      <Quote className="h-4 w-4" />
                    </span>
                    <blockquote className="text-sm leading-relaxed text-coolgray sm:text-base">
                      {review[lang]}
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

      {/* 9. STANDALONE ARCHITECTURAL WHATSAPP SERVICE-INQUIRY CARD */}
      <WhatsAppInquiryCard />

      {/* 10. CLEAN LUXURY CONVERSION HUB */}
      <ConversionHub onNavigate={onNavigate} onStartProject={onStartProject} />
    </div>
  );
}
