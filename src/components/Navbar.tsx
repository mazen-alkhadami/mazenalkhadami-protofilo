import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  FolderKanban,
  Github,
  Home,
  Instagram,
  Languages,
  Linkedin,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  CONFIG,
  PRIMARY_NAV_ITEMS,
  type NavLinkId,
  type PageRouteId,
} from '../data/portfolio';
import { BrandLogo } from './BrandLogo';
import { MagneticButton } from './ui/MagneticButton';

interface NavbarProps {
  activeNavKey: NavLinkId;
  onNavigate: (route: PageRouteId, focusSection?: 'design' | 'dev') => void;
  onStartProject: (serviceId?: string) => void;
  onOpenCommandPalette?: () => void;
}

const NAV_ICONS: Record<NavLinkId, typeof Home> = {
  home: Home,
  works: FolderKanban,
  'dev-projects': Code2,
  about: User,
  contact: MessageSquare,
};

export function Navbar({
  activeNavKey,
  onNavigate,
  onStartProject,
  onOpenCommandPalette,
}: NavbarProps) {
  const { isDark, toggleTheme } = useTheme();
  const { t, toggleLang } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleSelectItem = (
    route: PageRouteId,
    focusSection?: 'design' | 'dev',
  ) => {
    setMenuOpen(false);
    onNavigate(route, focusSection);
  };

  const handleStart = () => {
    setMenuOpen(false);
    onStartProject();
  };

  const socialLinks = [
    { href: CONFIG.github, label: 'GitHub', icon: Github },
    { href: CONFIG.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: CONFIG.instagram, label: 'Instagram', icon: Instagram },
    {
      href: `https://wa.me/${CONFIG.whatsapp}`,
      label: 'WhatsApp',
      icon: MessageCircle,
    },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out ${
          scrolled ? 'px-3 pt-2.5 sm:px-6 sm:pt-3' : 'px-4 pt-3 sm:px-8 sm:pt-4'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-2 transition-all duration-500 ease-out sm:gap-3 ${
            scrolled
              ? 'max-w-6xl rounded-full border border-hairline bg-surface-strong/92 px-3 py-2 shadow-glass-hover backdrop-blur-md sm:px-5'
              : 'max-w-7xl rounded-none border border-transparent bg-transparent px-1 py-2.5 shadow-none backdrop-blur-none sm:px-2'
          }`}
        >
          <BrandLogo
            size="sm"
            onClick={() => handleSelectItem('home')}
            className="shrink-0"
          />

          {/* 5 Primary Nav Links */}
          <nav
            aria-label="Primary"
            className={`hidden items-center gap-1 rounded-full p-1 transition-all duration-500 lg:flex ${
              scrolled
                ? 'border border-hairline bg-canvas/85 backdrop-blur-md dark:bg-[#101820]/70'
                : 'border border-transparent bg-transparent'
            }`}
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = activeNavKey === item.id;
              return (
                <a
                  key={item.id}
                  href={item.hash}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectItem(item.route, item.focusSection);
                  }}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200 ${
                    isActive
                      ? 'text-[#42D6B0] dark:text-[#101820]'
                      : 'text-coolgray hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={
                        reduceMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 z-0 rounded-full bg-[#101820] shadow-emerald-glow dark:bg-[#42D6B0]"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">
                    {t[item.labelKey]}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* End controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Quick Command Palette (Ctrl+K)"
                title="Ctrl+K / ⌘K"
                className="btn-glass-outline inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10"
              >
                <Search className="h-4 w-4 text-[#1D3444] dark:text-[#42D6B0]" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="btn-glass-outline inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#42D6B0]" />
              ) : (
                <Moon className="h-4 w-4 text-[#1D3444]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="btn-glass-outline inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-bold sm:h-10 sm:gap-1.5 sm:px-3.5 sm:text-sm"
              aria-label="Toggle language"
            >
              <Languages className="h-4 w-4 text-deep dark:text-mint" />
              <span>{t.lang}</span>
            </button>

            <MagneticButton className="hidden sm:inline-flex">
              <button
                type="button"
                onClick={handleStart}
                className="btn-emerald-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#42D6B0] dark:text-[#101820]" />
                <span>{t.hire}</span>
              </button>
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="btn-glass-outline inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10 lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen frosted mobile/tablet drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-canvas/95 px-5 pb-8 pt-24 backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto w-full max-w-md space-y-2.5">
              {PRIMARY_NAV_ITEMS.map((item, idx) => {
                const Icon = NAV_ICONS[item.id];
                const isActive = activeNavKey === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelectItem(item.route, item.focusSection);
                    }}
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.28 }}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 transition-colors ${
                      isActive
                        ? 'border-[#42D6B0]/45 bg-[#101820] text-[#F1F4F6] shadow-emerald-glow dark:bg-[#42D6B0] dark:text-[#101820]'
                        : 'border-hairline bg-surface text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-3 font-bold">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          isActive
                            ? 'bg-[#42D6B0]/20 text-[#42D6B0] dark:bg-[#101820]/15 dark:text-[#101820]'
                            : 'bg-[#1D3444]/10 text-[#1D3444] dark:bg-[#42D6B0]/15 dark:text-[#42D6B0]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>{t[item.labelKey]}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 opacity-75" />
                  </motion.a>
                );
              })}

              <motion.button
                type="button"
                onClick={handleStart}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22, duration: 0.28 }}
                className="btn-emerald-glow mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-bold"
              >
                <Sparkles className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
                <span>{t.hire}</span>
              </motion.button>
            </div>

            <div className="mx-auto mt-6 flex w-full max-w-md items-center justify-center gap-3 border-t border-hairline pt-6">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="btn-glass-outline inline-flex h-11 w-11 items-center justify-center rounded-full"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
