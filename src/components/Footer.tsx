import {
  Github,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { useTheme } from '../context/ThemeContext';
import {
  CONFIG,
  PRIMARY_NAV_ITEMS,
  type PageRouteId,
} from '../data/portfolio';
import { LiveLocalTime } from './ui/LiveLocalTime';

interface FooterProps {
  onNavigate: (route: PageRouteId, focusSection?: 'design' | 'dev') => void;
}

const LEGAL_LINKS: readonly { id: 'privacy' | 'terms' | 'refund'; hash: string }[] = [
  { id: 'privacy', hash: '#/privacy' },
  { id: 'terms', hash: '#/terms' },
  { id: 'refund', hash: '#/refund' },
];

export function Footer({ onNavigate }: FooterProps) {
  const { lang, isRtl, t } = useLanguage();
  const { isDark } = useTheme();
  const { availabilityLabel, contactConfig } = usePortfolioData();
  const currentYear = new Date().getFullYear();
  const footerWordmark = isDark
    ? '/images/brand/logo-full-dark.png'
    : '/images/brand/logo-full-light.png';

  const socialIcons = [
    { href: contactConfig.github, label: 'GitHub', icon: Github },
    { href: contactConfig.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: contactConfig.instagram, label: 'Instagram', icon: Instagram },
    {
      href: `https://wa.me/${contactConfig.whatsapp}`,
      label: 'WhatsApp',
      icon: MessageCircle,
    },
  ];

  return (
    <footer className="relative z-10 border-t border-hairline bg-white/95 dark:bg-[#1D3444]/90">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Column 1: Full Wordmark Logo + Bio + Availability */}
          <div className="space-y-4 md:col-span-5">
            <a
              href="#/home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              aria-label={isRtl ? 'مازن الخضمي' : 'Mazen Alkhadami'}
              className="inline-flex items-center focus-visible:rounded-lg"
            >
              <img
                src={footerWordmark}
                alt={isRtl ? 'مازن الخضمي' : 'Mazen Alkhadami'}
                className="h-7 w-auto object-contain sm:h-8"
              />
            </a>
            <p className="max-w-sm text-sm leading-relaxed text-coolgray sm:text-base">
              {t.ftAbout}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/30 bg-canvas/75 px-3.5 py-1.5 text-xs font-bold text-ink">
                <span className="h-2 w-2 rounded-full bg-[#42D6B0]" />
                <span>{availabilityLabel[lang]}</span>
              </span>
              <LiveLocalTime />
            </div>
          </div>

          {/* Column 2: Quick Navigation Links (all 5 nav links) */}
          <div className="space-y-3.5 md:col-span-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink">
              {t.ftLinks}
            </h3>
            <ul className="space-y-2.5">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.route, item.focusSection);
                    }}
                    className="inline-block text-sm font-semibold text-coolgray transition-colors hover:text-deep dark:hover:text-[#42D6B0]"
                  >
                    {t[item.labelKey]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Direct Contact Details & Tactile Channel Pills */}
          <div className="space-y-3.5 md:col-span-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink">
              {t.ftContact}
            </h3>

            <div className="flex flex-col items-start gap-2.5">
              <a
                href={`https://wa.me/${contactConfig.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-emerald-glow inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
                <span>{t.wa}</span>
              </a>

              <a
                href={`mailto:${contactConfig.email}`}
                className="btn-glass-outline inline-flex max-w-full items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#42D6B0]" />
                <span dir="ltr" className="truncate">
                  {contactConfig.email}
                </span>
              </a>

              <a
                href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}
                className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#42D6B0]" />
                <span dir="ltr" className="font-bold text-ink">
                  {CONFIG.phone}
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright + Legal Links + 44x44 Social Tiles */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-hairline pt-7 md:flex-row">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-start">
            <p className="text-xs text-coolgray sm:text-sm">
              © {currentYear}{' '}
              <a
                href={`https://wa.me/${contactConfig.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-bold text-deep hover:underline dark:text-[#42D6B0] ${
                  isRtl ? 'brand-name-ar' : ''
                }`}
              >
                {isRtl ? 'مازن الخضمي' : 'Mazen Alkhadami'}
              </a>{' '}
              · {t.rights}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-coolgray">
              {LEGAL_LINKS.map((legal, idx) => (
                <span key={legal.id} className="inline-flex items-center gap-3">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <a
                    href={legal.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(legal.id);
                    }}
                    className="transition-colors hover:text-deep dark:hover:text-[#42D6B0]"
                  >
                    {t[legal.id]}
                  </a>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {socialIcons.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-canvas/80 text-ink transition-all duration-200 hover:-translate-y-1 hover:border-[#42D6B0] hover:bg-[#101820] hover:text-[#42D6B0] hover:shadow-emerald-glow dark:bg-[#1D3444]/60 dark:hover:bg-[#42D6B0] dark:hover:text-[#101820]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
