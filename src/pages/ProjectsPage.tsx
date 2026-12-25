import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Eye,
  Github,
  MessageCircle,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { TechBrandIcon } from '../components/ui/TechBrandIcon';
import { TiltCard } from '../components/ui/TiltCard';
import { DesignCarousel } from '../components/works/DesignCarousel';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import {
  PHASE3_UI_COPY,
  PROJECT_FILTER_CATEGORIES,
} from '../data/phase3Data';
import { type ProjectItem } from '../data/portfolio';

interface ProjectsPageProps {
  focusSection: 'design' | 'dev';
  scrollNonce: number;
  onStartProject: (serviceId?: string) => void;
}

const TAG_ICON_SLUG: Record<string, string> = {
  'Next.js': 'nextjs',
  TypeScript: 'typescript',
  React: 'react',
  'Tailwind CSS': 'tailwindcss',
  'Auth.js': 'authjs',
  Prisma: 'prisma',
  'Neon PostgreSQL': 'postgresql',
};

export function ProjectsPage({
  focusSection,
  scrollNonce,
  onStartProject,
}: ProjectsPageProps) {
  const { lang, isRtl, t } = useLanguage();
  const { projects: liveProjects, projectCategories, contactConfig } =
    usePortfolioData();
  const reduceMotion = useReducedMotion();
  const copy = PHASE3_UI_COPY[lang];
  const wk = copy.works;

  const designSectionRef = useRef<HTMLElement>(null);
  const devSectionRef = useRef<HTMLElement>(null);

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );

  // Scroll cleanly to Dev Projects when triggered from "مشاريعي البرمجية" (#/works#dev)
  useEffect(() => {
    if (focusSection !== 'dev') return;
    const timer = window.setTimeout(() => {
      devSectionRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [focusSection, scrollNonce, reduceMotion]);

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  const filterTabs = [
    {
      id: 'all',
      label: { ar: 'الكل', en: 'All' },
      matches: () => true,
    },
    ...projectCategories.map((cat) => {
      const staticTab = PROJECT_FILTER_CATEGORIES.find(
        (st) => st.id === cat.id,
      );
      return {
        id: cat.id,
        label: { ar: cat.label_ar, en: cat.label_en },
        matches: (p: ProjectItem) => {
          if (p.category && p.category.trim().length > 0) {
            return p.category === cat.id;
          }
          return staticTab ? staticTab.matches(p) : false;
        },
      };
    }),
  ];

  const currentTab =
    filterTabs.find((cat) => cat.id === activeFilter) ?? filterTabs[0];

  const filteredProjects = liveProjects.filter(currentTab.matches);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <SectionHeader
        align="center"
        eyebrow={wk.eyebrow}
        title={wk.pageTitle}
        subtitle={wk.pageSubtitle}
      />

      {/* Quick Section Switcher Pills */}
      <div className="mb-14 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() =>
            designSectionRef.current?.scrollIntoView({
              behavior: reduceMotion ? 'auto' : 'smooth',
            })
          }
          className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            focusSection === 'design'
              ? 'border-[#42D6B0]/50 bg-[#101820] text-[#42D6B0] shadow-emerald-glow dark:bg-[#42D6B0] dark:text-[#101820]'
              : 'btn-glass-outline'
          }`}
        >
          <Palette className="h-4 w-4" />
          <span>{wk.jumpDesign}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            devSectionRef.current?.scrollIntoView({
              behavior: reduceMotion ? 'auto' : 'smooth',
            })
          }
          className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            focusSection === 'dev'
              ? 'border-[#42D6B0]/50 bg-[#101820] text-[#42D6B0] shadow-emerald-glow dark:bg-[#42D6B0] dark:text-[#101820]'
              : 'btn-glass-outline'
          }`}
        >
          <Code2 className="h-4 w-4" />
          <span>{wk.jumpDev}</span>
        </button>
      </div>

      {/* SECTION 1: PRO MULTI-CATEGORY INTERACTIVE DESIGN CAROUSEL */}
      <section
        ref={designSectionRef}
        id="design-works-section"
        className="mb-24 scroll-mt-24"
      >
        <SectionHeader
          align="center"
          eyebrow={wk.designSectionEyebrow}
          title={wk.designSectionTitle}
          subtitle={wk.designSectionSubtitle}
        />

        <DesignCarousel />
      </section>

      {/* SECTION 2: PROGRAMMING & DEVELOPMENT PROJECTS */}
      <section
        ref={devSectionRef}
        id="dev-projects-section"
        className="mb-20 scroll-mt-24"
      >
        <SectionHeader
          align="center"
          eyebrow={wk.devSectionEyebrow}
          title={wk.devSectionTitle}
          subtitle={wk.devSectionSubtitle}
        />

        {/* Smooth Framer Motion layoutId Filter Pills */}
        <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
          <div className="glass-card inline-flex flex-wrap items-center justify-center gap-1 rounded-full p-1.5">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              const count = liveProjects.filter(tab.matches).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                    isActive
                      ? 'text-[#42D6B0] dark:text-[#101820]'
                      : 'text-coolgray hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projectFilterPill"
                      transition={
                        reduceMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 z-0 rounded-full bg-[#101820] shadow-emerald-glow dark:bg-[#42D6B0]"
                    />
                  )}
                  <span className="relative z-10">{tab.label[lang]}</span>
                  <span
                    dir="ltr"
                    className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      isActive
                        ? 'bg-[#42D6B0]/20 text-[#42D6B0] dark:bg-[#101820]/15 dark:text-[#101820]'
                        : 'bg-canvas/70 text-coolgray'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Projects Grid with normalized equal-height alignment */}
        {filteredProjects.length === 0 ? (
          <div className="surface-card p-10 text-center text-coolgray">
            {wk.emptyState}
          </div>
        ) : (
          <motion.div
            layout={!reduceMotion}
            className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.article
                  key={project.name}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
                  }
                  transition={{
                    duration: 0.36,
                    delay: index * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex h-full flex-col"
                >
                  <TiltCard>
                    <SpotlightCard className="group flex h-full flex-col">
                    {/* Screenshot or Mini Browser Mockup Header */}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="relative block w-full overflow-hidden border-b border-hairline bg-canvas/80 text-start focus-visible:outline-none"
                    >
                      <div className="flex items-center justify-between border-b border-hairline bg-surface-strong/80 px-3.5 py-2">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#42D6B0]" />
                          <span className="h-2 w-2 rounded-full bg-[#82939E]/60" />
                          <span className="h-2 w-2 rounded-full bg-[#1D3444]/40 dark:bg-[#F1F4F6]/30" />
                        </div>
                        <span
                          dir="ltr"
                          className="max-w-[150px] truncate rounded-md border border-hairline bg-canvas/70 px-2 py-0.5 font-mono text-[10px] text-coolgray"
                        >
                          {project.demo
                            ? project.demo
                                .replace(/^https?:\/\//, '')
                                .replace(/\/$/, '')
                            : project.name}
                        </span>
                      </div>

                      {project.img ? (
                        <img
                          src={project.img}
                          alt={project.name}
                          loading="lazy"
                          className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div
                          className="relative flex h-48 items-center justify-center overflow-hidden p-5 transition-transform duration-500 group-hover:scale-[1.04]"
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
                      )}

                      <span className="glass-card absolute bottom-3 start-3 z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-ink">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#42D6B0]" />
                        <span>{project.status[lang]}</span>
                      </span>
                    </button>

                    {/* Normalized Body + Bottom-Pinned Action Footer */}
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

                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
                        {project.demo && project.demo.startsWith('http') && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="btn-emerald-glow relative z-10 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold"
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
                            className="btn-glass-outline relative z-10 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold"
                          >
                            <Github className="h-3.5 w-3.5" />
                            <span>{t.codeBtn}</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProject(project);
                          }}
                          className="btn-glass-outline relative z-10 ms-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#42D6B0]" />
                          <span>{t.details}</span>
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                  </TiltCard>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* UNIQUE CLOSING CTA BOX: Free Project Consultation & Start Project */}
      <SpotlightCard
        glowHighlight
        className="!border-[#42D6B0]/40 !bg-[#1D3444] p-8 text-center text-[#F1F4F6] shadow-emerald-glow sm:p-12"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/40 bg-[#101820]/70 px-4 py-1.5 text-xs font-bold text-[#42D6B0]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{wk.consultEyebrow}</span>
          </span>

          <h2 className="text-2xl font-black text-[#F1F4F6] sm:text-4xl">
            {wk.consultTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F1F4F6]/80 sm:text-base">
            {wk.consultSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onStartProject()}
              className="inline-flex items-center gap-2 rounded-full bg-[#42D6B0] px-7 py-3 text-sm font-black text-[#101820] shadow-emerald-glow transition-transform hover:-translate-y-0.5 sm:text-base"
            >
              <Sparkles className="h-4 w-4" />
              <span>{wk.consultStartBtn}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <a
              href={`https://wa.me/${contactConfig.whatsapp}?text=${encodeURIComponent(
                wk.consultTitle,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#F1F4F6]/30 bg-[#101820]/80 px-6 py-3 text-sm font-bold text-[#F1F4F6] transition-all hover:-translate-y-0.5 hover:border-[#42D6B0] hover:text-[#42D6B0]"
            >
              <MessageCircle className="h-4 w-4 text-[#42D6B0]" />
              <span>{wk.consultWhatsappBtn}</span>
            </a>
          </div>
        </div>
      </SpotlightCard>

      {/* Interactive Project Details Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.name}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedProject(null);
            }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#101820]/65 p-3 backdrop-blur-md sm:p-5"
          >
            <motion.div
              initial={
                reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }
              }
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#42D6B0]/35 bg-surface-strong shadow-glass-hover backdrop-blur-md"
            >
              <div
                className="relative flex h-52 items-center justify-center p-6 sm:h-60"
                style={{
                  background: `linear-gradient(135deg, ${selectedProject.c1} 0%, ${selectedProject.c2} 100%)`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close"
                  className="absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F1F4F6]/25 bg-[#101820]/60 text-[#F1F4F6] backdrop-blur-md transition-colors hover:border-[#42D6B0] hover:text-[#42D6B0]"
                >
                  <X className="h-4 w-4" />
                </button>

                {selectedProject.img ? (
                  <img
                    src={selectedProject.img}
                    alt={selectedProject.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-90"
                  />
                ) : (
                  <span
                    dir="ltr"
                    className="rounded-2xl border border-[#F1F4F6]/25 bg-[#101820]/50 px-6 py-3 text-center font-sans-en text-lg font-black text-[#F1F4F6] backdrop-blur-md sm:text-xl"
                  >
                    {selectedProject.name}
                  </span>
                )}

                <span className="glass-card absolute bottom-4 start-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-ink">
                  <span className="h-2 w-2 rounded-full bg-[#42D6B0]" />
                  <span>{selectedProject.status[lang]}</span>
                </span>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                <div>
                  <h3
                    dir="ltr"
                    className={`text-2xl font-black text-ink ${
                      isRtl ? 'text-right' : 'text-left'
                    }`}
                  >
                    {selectedProject.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-coolgray sm:text-base">
                    {selectedProject[lang]}
                  </p>
                </div>

                <div>
                  <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-deep dark:text-[#42D6B0]">
                    {wk.highlightsTitle}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => {
                      const slug = TAG_ICON_SLUG[tag];
                      return (
                        <span
                          key={tag}
                          dir="ltr"
                          className="inline-flex items-center gap-2 rounded-xl border border-[#42D6B0]/30 bg-canvas/80 px-3 py-1.5 text-xs font-bold text-ink dark:bg-[#101820]/70"
                        >
                          {slug && (
                            <TechBrandIcon
                              slug={slug}
                              className="h-3.5 w-3.5 text-deep dark:text-[#42D6B0]"
                            />
                          )}
                          <span>{tag}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
                  {selectedProject.demo &&
                    selectedProject.demo.startsWith('http') && (
                      <a
                        href={selectedProject.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="btn-emerald-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold sm:text-sm"
                      >
                        <span>{t.demo}</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  {selectedProject.code &&
                    selectedProject.code.startsWith('http') && (
                      <a
                        href={selectedProject.code}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold sm:text-sm"
                      >
                        <Github className="h-4 w-4" />
                        <span>{t.codeBtn}</span>
                      </a>
                    )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProject(null);
                      onStartProject('web-development');
                    }}
                    className="btn-glass-outline ms-auto inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold sm:text-sm"
                  >
                    <Sparkles className="h-4 w-4 text-[#42D6B0]" />
                    <span>{wk.startSimilar}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
