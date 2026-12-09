import {
  ArrowUpRight,
  Instagram,
  Mail,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { HOME_UI_COPY } from '../../data/homeExtras';
import { CONFIG, type NavRouteId } from '../../data/portfolio';
import { MagneticButton } from '../ui/MagneticButton';
import { SpotlightCard } from '../ui/SpotlightCard';

interface ConversionHubProps {
  onNavigate: (route: NavRouteId) => void;
  onStartProject: (serviceId?: string) => void;
}

export function ConversionHub({
  onNavigate,
  onStartProject,
}: ConversionHubProps) {
  const { lang, t } = useLanguage();
  const ui = HOME_UI_COPY[lang];

  return (
    <section className="pb-20 pt-8">
      <SpotlightCard glowHighlight className="p-7 sm:p-11 lg:p-14">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#101820] px-4 py-1.5 text-xs font-bold text-[#42D6B0] dark:bg-[#1D3444]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{ui.hubEyebrow}</span>
          </span>

          <h2 className="gradient-text-brand max-w-2xl text-3xl font-black sm:text-4xl lg:text-[2.65rem]">
            {ui.hubTitle}
          </h2>
          <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-coolgray sm:text-base">
            {ui.hubSubtitle}
          </p>

          {/* 4 Sleek Unified Brand Action Cards */}
          <div className="mt-9 grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <MagneticButton className="flex w-full">
              <button
                type="button"
                onClick={() => onStartProject()}
                className="group flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-[#42D6B0]/50 bg-[#101820] px-5 py-5 text-center text-[#F1F4F6] shadow-emerald-glow transition-all duration-200 hover:-translate-y-1 hover:border-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#42D6B0]/15 text-[#42D6B0] dark:bg-[#101820]/15 dark:text-[#101820]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
                  <span>{t.hire}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="text-[11px] opacity-75">
                  {ui.hubActionHints.start}
                </span>
              </button>
            </MagneticButton>

            <a
              href={`https://wa.me/${CONFIG.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass-outline group flex flex-col items-center justify-center gap-2 rounded-2xl px-5 py-5 text-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-canvas/80 text-[#42D6B0]">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="text-sm font-extrabold">{t.wa}</span>
              <span className="text-[11px] text-coolgray">
                {ui.hubActionHints.whatsapp}
              </span>
            </a>

            <a
              href={CONFIG.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass-outline group flex flex-col items-center justify-center gap-2 rounded-2xl px-5 py-5 text-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-canvas/80 text-[#42D6B0]">
                <Instagram className="h-5 w-5" />
              </span>
              <span className="text-sm font-extrabold">{t.ig}</span>
              <span className="text-[11px] text-coolgray">
                {ui.hubActionHints.instagram}
              </span>
            </a>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="btn-glass-outline group flex flex-col items-center justify-center gap-2 rounded-2xl px-5 py-5 text-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-canvas/80 text-[#42D6B0]">
                <Mail className="h-5 w-5" />
              </span>
              <span className="text-sm font-extrabold">{t.contactMe}</span>
              <span className="text-[11px] text-coolgray">
                {ui.hubActionHints.contact}
              </span>
            </button>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
