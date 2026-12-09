import { ArrowLeft, ArrowRight, FileText, RotateCcw, ShieldCheck } from 'lucide-react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { useLanguage } from '../context/LanguageContext';
import {
  LEGAL_DOCUMENTS,
  LEGAL_UI_COPY,
  type LegalDocId,
} from '../data/legalData';

interface LegalPageProps {
  activeLegal: LegalDocId;
  onSelectLegal: (doc: LegalDocId) => void;
  onBackHome: () => void;
}

const LEGAL_TABS: readonly { id: LegalDocId; icon: typeof ShieldCheck }[] = [
  { id: 'privacy', icon: ShieldCheck },
  { id: 'terms', icon: FileText },
  { id: 'refund', icon: RotateCcw },
];

export function LegalPage({
  activeLegal,
  onSelectLegal,
  onBackHome,
}: LegalPageProps) {
  const { lang, isRtl } = useLanguage();
  const doc = LEGAL_DOCUMENTS[activeLegal];
  const ui = LEGAL_UI_COPY[lang];
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <SectionHeader
        align="center"
        eyebrow={ui.eyebrow}
        title={doc.title[lang]}
        subtitle={doc.subtitle[lang]}
      />

      {/* Policy Switcher Pills */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {LEGAL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeLegal;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectLegal(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                active
                  ? 'border-[#42D6B0]/50 bg-[#101820] text-[#42D6B0] shadow-emerald-glow dark:bg-[#42D6B0] dark:text-[#101820]'
                  : 'border-hairline bg-surface text-coolgray hover:border-[#42D6B0]/50 hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{LEGAL_DOCUMENTS[tab.id].title[lang]}</span>
            </button>
          );
        })}
      </div>

      <SpotlightCard glowHighlight className="p-6 sm:p-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4 text-xs font-semibold text-coolgray">
          <span className={lang === 'ar' ? 'brand-name-ar text-sm font-bold text-ink' : 'font-bold text-ink'}>
            {lang === 'ar' ? 'مازن الخضمي' : 'Mazen Alkhadami'}
          </span>
          <span>{doc.updatedAt[lang]}</span>
        </div>

        <div className="space-y-6">
          {doc.sections.map((section) => (
            <section
              key={section.title.en}
              className="rounded-2xl border border-hairline bg-canvas/65 p-5 dark:bg-[#101820]/55"
            >
              <h2 className="text-base font-extrabold text-ink sm:text-lg">
                {section.title[lang]}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-coolgray sm:text-base">
                {section.body[lang]}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex justify-center border-t border-hairline pt-6">
          <button
            type="button"
            onClick={onBackHome}
            className="btn-glass-outline inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
          >
            <BackIcon className="h-4 w-4 text-[#42D6B0]" />
            <span>{ui.backHome}</span>
          </button>
        </div>
      </SpotlightCard>
    </div>
  );
}
