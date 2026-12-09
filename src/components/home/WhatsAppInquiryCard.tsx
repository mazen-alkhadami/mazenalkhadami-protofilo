import { useState, type FormEvent } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { BRAND_BENTO_DOMAINS, HOME_UI_COPY } from '../../data/homeExtras';
import { CONFIG } from '../../data/portfolio';
import { SectionHeader } from '../ui/SectionHeader';
import { SpotlightCard } from '../ui/SpotlightCard';

export function WhatsAppInquiryCard() {
  const { lang, t } = useLanguage();
  const ui = HOME_UI_COPY[lang];
  const [name, setName] = useState('');
  const [fieldId, setFieldId] = useState('');
  const [details, setDetails] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const selectedDomain = BRAND_BENTO_DOMAINS.find((d) => d.id === fieldId);
    const fieldLabel = selectedDomain ? selectedDomain.title[lang] : '-';

    const message = [
      `*${t.hire}*`,
      `${ui.waCardNameLabel}: ${name.trim()}`,
      `${ui.waCardFieldLabel}: ${fieldLabel}`,
      `${ui.waCardDetailsLabel}: ${details.trim()}`,
    ].join('\n');

    window.open(
      `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <section className="py-12 sm:py-16">
      <SectionHeader
        align="center"
        eyebrow={ui.waCardEyebrow}
        title={ui.waCardTitle}
        subtitle={ui.waCardSubtitle}
      />

      <SpotlightCard
        glowHighlight
        className="mx-auto max-w-3xl p-6 sm:p-9 lg:p-10"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-2 text-start">
              <span className="block text-xs font-bold text-ink sm:text-sm">
                {ui.waCardNameLabel}
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={ui.waCardNamePlaceholder}
                className="h-12 w-full rounded-xl border border-hairline bg-canvas/75 px-4 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
              />
            </label>

            <label className="block space-y-2 text-start">
              <span className="block text-xs font-bold text-ink sm:text-sm">
                {ui.waCardFieldLabel}
              </span>
              <select
                required
                value={fieldId}
                onChange={(e) => setFieldId(e.target.value)}
                className="h-12 w-full rounded-xl border border-hairline bg-canvas/75 px-4 text-sm text-ink transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
              >
                <option value="" disabled>
                  {ui.waCardFieldPlaceholder}
                </option>
                {BRAND_BENTO_DOMAINS.map((domain) => (
                  <option key={domain.id} value={domain.id}>
                    {domain.title[lang]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-2 text-start">
            <span className="block text-xs font-bold text-ink sm:text-sm">
              {ui.waCardDetailsLabel}
            </span>
            <textarea
              rows={4}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={ui.waCardDetailsPlaceholder}
              className="w-full resize-y rounded-xl border border-hairline bg-canvas/75 p-4 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
            />
          </label>

          <button
            type="submit"
            className="btn-emerald-glow flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-sm font-bold sm:text-base"
          >
            <MessageCircle className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
            <span>{ui.waCardSubmit}</span>
            <Send className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
          </button>
        </form>
      </SpotlightCard>
    </section>
  );
}
