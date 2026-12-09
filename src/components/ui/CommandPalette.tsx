import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Code2,
  Copy,
  FolderKanban,
  Home,
  Languages,
  MessageCircle,
  MessageSquare,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { CONFIG, type PageRouteId } from '../../data/portfolio';
import { useToast } from './Toast';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: PageRouteId, focusSection?: 'design' | 'dev') => void;
  onStartProject: (serviceId?: string) => void;
}

interface CommandItem {
  id: string;
  group: 'nav' | 'action';
  labelAr: string;
  labelEn: string;
  keywords: string;
  icon: typeof Home;
  run: () => void;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

export function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onStartProject,
}: CommandPaletteProps) {
  const { lang, toggleLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'nav-home',
        group: 'nav',
        labelAr: 'الرئيسية',
        labelEn: 'Home',
        keywords: 'home main الرئيسية',
        icon: Home,
        run: () => onNavigate('home'),
      },
      {
        id: 'nav-works-design',
        group: 'nav',
        labelAr: 'أعمالي (التصميم)',
        labelEn: 'My Works (Design)',
        keywords: 'design works portfolio أعمالي التصميم معرض',
        icon: FolderKanban,
        run: () => onNavigate('works', 'design'),
      },
      {
        id: 'nav-works-dev',
        group: 'nav',
        labelAr: 'مشاريعي البرمجية',
        labelEn: 'Programming Projects',
        keywords: 'dev software code programming مشاريعي البرمجة تطوير',
        icon: Code2,
        run: () => onNavigate('works', 'dev'),
      },
      {
        id: 'nav-about',
        group: 'nav',
        labelAr: 'من أنا',
        labelEn: 'About Me',
        keywords: 'about profile bio من أنا نبذة',
        icon: User,
        run: () => onNavigate('about'),
      },
      {
        id: 'nav-contact',
        group: 'nav',
        labelAr: 'تواصل معي',
        labelEn: 'Contact Me',
        keywords: 'contact reach message تواصل معي',
        icon: MessageSquare,
        run: () => onNavigate('contact'),
      },
      {
        id: 'act-start',
        group: 'action',
        labelAr: 'ابدأ مشروعك',
        labelEn: 'Start a Project',
        keywords: 'start project hire estimate ابدأ مشروعك حاسبة',
        icon: Sparkles,
        run: () => onStartProject(),
      },
      {
        id: 'act-copy-email',
        group: 'action',
        labelAr: 'نسخ البريد الإلكتروني',
        labelEn: 'Copy Email Address',
        keywords: 'copy email mail نسخ البريد الايميل',
        icon: Copy,
        run: () => {
          void copyText(CONFIG.email).then((ok) => {
            if (ok) {
              showToast(
                lang === 'ar' ? 'تم النسخ إلى الحافظة' : 'Copied to clipboard',
              );
            }
          });
        },
      },
      {
        id: 'act-whatsapp',
        group: 'action',
        labelAr: 'فتح واتساب',
        labelEn: 'Open WhatsApp',
        keywords: 'whatsapp chat message فتح واتساب محادثة',
        icon: MessageCircle,
        run: () => {
          window.open(
            `https://wa.me/${CONFIG.whatsapp}`,
            '_blank',
            'noopener,noreferrer',
          );
        },
      },
      {
        id: 'act-theme',
        group: 'action',
        labelAr: 'تبديل الثيم (فاتح/داكن)',
        labelEn: 'Toggle Theme (Light / Dark)',
        keywords: 'theme dark light mode تبديل الثيم ليلي نهاري',
        icon: isDark ? Sun : Moon,
        run: () => toggleTheme(),
      },
      {
        id: 'act-lang',
        group: 'action',
        labelAr: 'تبديل اللغة (عربي/إنجليزي)',
        labelEn: 'Switch Language (AR / EN)',
        keywords: 'language arabic english تبديل اللغة عربي إنجليزي',
        icon: Languages,
        run: () => toggleLang(),
      },
    ],
    [
      isDark,
      lang,
      onNavigate,
      onStartProject,
      showToast,
      toggleLang,
      toggleTheme,
    ],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.labelAr.toLowerCase().includes(q) ||
        item.labelEn.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  const executeItem = (item: CommandItem) => {
    onClose();
    item.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) executeItem(target);
    }
  };

  const navItems = filtered.filter((i) => i.group === 'nav');
  const actionItems = filtered.filter((i) => i.group === 'action');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'لوحة الأوامر السريعة' : 'Quick Command Palette'}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-[110] flex items-start justify-center bg-[#101820]/65 px-3 pt-20 backdrop-blur-md sm:pt-28"
        >
          <motion.div
            initial={
              reduceMotion ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }
            }
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#42D6B0]/35 bg-[#FFFFFF]/95 text-[#101820] shadow-glass-hover backdrop-blur-2xl dark:bg-[#101820]/95 dark:text-[#F1F4F6]"
          >
            {/* Search input header */}
            <div className="flex items-center gap-3 border-b border-[#1D3444]/10 px-4 py-3.5 dark:border-[#82939E]/20">
              <Search className="h-4 w-4 shrink-0 text-[#42D6B0]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث عن صفحة أو إجراء سريع…'
                    : 'Search pages or quick actions…'
                }
                className="w-full bg-transparent text-sm font-medium text-[#101820] placeholder:text-[#82939E] focus:outline-none dark:text-[#F1F4F6]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#1D3444]/15 text-[#82939E] transition-colors hover:border-[#42D6B0] hover:text-[#101820] dark:border-[#82939E]/25 dark:hover:text-[#F1F4F6]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Grouped Results */}
            <div className="max-h-[60vh] space-y-4 overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#82939E]">
                  {lang === 'ar'
                    ? 'لا توجد نتائج مطابقة.'
                    : 'No matching commands found.'}
                </div>
              ) : (
                <>
                  {navItems.length > 0 && (
                    <div>
                      <div className="mb-1.5 px-3 text-[11px] font-extrabold uppercase tracking-wider text-[#82939E]">
                        {lang === 'ar' ? 'التنقل' : 'Navigation'}
                      </div>
                      <div className="space-y-1">
                        {navItems.map((item) => {
                          const idx = filtered.indexOf(item);
                          const active = idx === activeIndex;
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => executeItem(item)}
                              className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-start text-sm font-bold transition-colors ${
                                active
                                  ? 'bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]'
                                  : 'text-[#101820] hover:bg-[#F1F4F6] dark:text-[#F1F4F6] dark:hover:bg-[#1D3444]/60'
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>
                                  {lang === 'ar' ? item.labelAr : item.labelEn}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {actionItems.length > 0 && (
                    <div>
                      <div className="mb-1.5 px-3 text-[11px] font-extrabold uppercase tracking-wider text-[#82939E]">
                        {lang === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}
                      </div>
                      <div className="space-y-1">
                        {actionItems.map((item) => {
                          const idx = filtered.indexOf(item);
                          const active = idx === activeIndex;
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => executeItem(item)}
                              className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-start text-sm font-bold transition-colors ${
                                active
                                  ? 'bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]'
                                  : 'text-[#101820] hover:bg-[#F1F4F6] dark:text-[#F1F4F6] dark:hover:bg-[#1D3444]/60'
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>
                                  {lang === 'ar' ? item.labelAr : item.labelEn}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-[#1D3444]/10 bg-[#F1F4F6]/70 px-4 py-2 text-[11px] text-[#82939E] dark:border-[#82939E]/20 dark:bg-[#1D3444]/40">
              <span>
                {lang === 'ar'
                  ? 'استخدم ↑ ↓ للتنقل و Enter للتنفيذ'
                  : 'Use ↑ ↓ to navigate and Enter to run'}
              </span>
              <span dir="ltr" className="font-mono font-bold">
                ESC
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
