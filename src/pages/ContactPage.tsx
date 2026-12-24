import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { LiveLocalTime } from '../components/ui/LiveLocalTime';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { useToast } from '../components/ui/Toast';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { BRAND_BENTO_DOMAINS } from '../data/homeExtras';
import { PHASE3_UI_COPY } from '../data/phase3Data';
import { CONFIG } from '../data/portfolio';

interface ContactPageProps {
  onStartProject: (serviceId?: string) => void;
}

async function copyToClipboard(text: string): Promise<boolean> {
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

export function ContactPage({ onStartProject }: ContactPageProps) {
  const { lang, isRtl, t } = useLanguage();
  const { contactConfig } = usePortfolioData();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const copy = PHASE3_UI_COPY[lang];
  const ct = copy.contact;

  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [domainId, setDomainId] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleCopy = async (value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) showToast(copy.copiedToast);
  };

  const buildMessage = () => {
    const selectedDomain = BRAND_BENTO_DOMAINS.find((d) => d.id === domainId);
    const subjectLabel = selectedDomain
      ? selectedDomain.title[lang]
      : ct.generalOption;

    return [
      `${t.waMsg}${name.trim()}`,
      `${ct.contactLabel}: ${contactInfo.trim()}`,
      `${ct.domainLabel}: ${subjectLabel}`,
      `${ct.messageLabel}: ${message.trim()}`,
    ].join('\n');
  };

  const submitLeadCapture = (channelLabel: string) => {
    if (!name.trim() || !contactInfo.trim()) return;
    const selectedDomain = BRAND_BENTO_DOMAINS.find((d) => d.id === domainId);
    const subjectLabel = selectedDomain
      ? selectedDomain.title.ar
      : ct.generalOption;

    void fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        source: 'contact',
        client_name: name.trim(),
        contact_info: contactInfo.trim(),
        project_type: subjectLabel,
        message: message.trim(),
        brief_json: {
          channel: channelLabel,
          domain: subjectLabel,
        },
      }),
    }).catch(() => {});
  };

  const handleSubmitWhatsApp = (e: FormEvent) => {
    e.preventDefault();
    submitLeadCapture('whatsapp');
    const text = buildMessage();
    window.open(
      `https://wa.me/${contactConfig.whatsapp}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer',
    );
    setSubmitted(true);
  };

  const handleSendEmail = () => {
    if (!name.trim() || !message.trim()) return;
    submitLeadCapture('email');
    const selectedDomain = BRAND_BENTO_DOMAINS.find((d) => d.id === domainId);
    const subjectLabel = selectedDomain
      ? selectedDomain.title[lang]
      : ct.generalOption;

    const subject = `${subjectLabel} — ${name.trim()}`;
    const body = buildMessage();
    window.location.href = `mailto:${contactConfig.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  const socialChannels = [
    {
      label: t.wa,
      value: 'WhatsApp',
      href: `https://wa.me/${contactConfig.whatsapp}`,
      icon: MessageCircle,
    },
    {
      label: t.ig,
      value: CONFIG.instagramName,
      href: contactConfig.instagram,
      icon: Instagram,
    },
    {
      label: 'LinkedIn',
      value: 'Mazen Alkhadami',
      href: contactConfig.linkedin,
      icon: Linkedin,
    },
    {
      label: 'GitHub',
      value: '@mazen-alkhadami',
      href: contactConfig.github,
      icon: Github,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <SectionHeader
        align="center"
        eyebrow={ct.eyebrow}
        title={t.contactT}
        subtitle={t.contactS}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left/Start Column: Direct Channels + Smart 1-Click Copy */}
        <div className="space-y-4 lg:col-span-5">
          <SpotlightCard glowHighlight className="p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#101820] px-3.5 py-1.5 text-xs font-bold text-[#42D6B0] dark:bg-[#1D3444]">
                <span className="h-2 w-2 rounded-full bg-[#42D6B0]" />
                <span>{ct.slaBadge}</span>
              </div>
              <LiveLocalTime />
            </div>

            <h2 className="text-xl font-extrabold text-ink">
              {ct.channelsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-coolgray">
              {ct.channelsSubtitle}
            </p>

            <div className="mt-5 space-y-3">
              {/* Email tile with 1-click Smart Copy */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-canvas/75 p-3.5 dark:bg-[#101820]/60">
                <a
                  href={`mailto:${CONFIG.email}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface text-[#42D6B0]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-coolgray">
                      {t.mail}
                    </div>
                    <div
                      dir="ltr"
                      className="truncate text-sm font-bold text-ink"
                    >
                      {CONFIG.email}
                    </div>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(CONFIG.email)}
                  aria-label={`${copy.copyBtn} ${t.mail}`}
                  className="btn-glass-outline inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                >
                  <Copy className="h-3.5 w-3.5 text-[#42D6B0]" />
                  <span>{copy.copyBtn}</span>
                </button>
              </div>

              {/* Phone tile with proper bidi & 1-click Smart Copy */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-canvas/75 p-3.5 dark:bg-[#101820]/60">
                <a
                  href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface text-[#42D6B0]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-coolgray">
                      {t.tel}
                    </div>
                    <div
                      dir="ltr"
                      className={`truncate text-sm font-bold text-ink ${
                        isRtl ? 'text-right' : 'text-left'
                      }`}
                    >
                      {CONFIG.phone}
                    </div>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(CONFIG.phone)}
                  aria-label={`${copy.copyBtn} ${t.tel}`}
                  className="btn-glass-outline inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                >
                  <Copy className="h-3.5 w-3.5 text-[#42D6B0]" />
                  <span>{copy.copyBtn}</span>
                </button>
              </div>
            </div>

            {/* 4 Social Channel Tiles */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {socialChannels.map((ch) => {
                const Icon = ch.icon;
                return (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass-outline flex items-center gap-2.5 rounded-2xl p-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-canvas/80 text-[#42D6B0]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-ink">
                        {ch.label}
                      </div>
                      <div
                        dir="ltr"
                        className="truncate text-[11px] text-coolgray"
                      >
                        {ch.value}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </SpotlightCard>
        </div>

        {/* Right/End Column: Direct Message Form */}
        <div className="lg:col-span-7">
          <SpotlightCard glowHighlight className="p-6 sm:p-9">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="sent"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#42D6B0]/40 bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]">
                    <CheckCircle2 className="h-7 w-7" />
                  </span>
                  <h3 className="text-2xl font-black text-ink">
                    {ct.sentTitle}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-coolgray sm:text-base">
                    {ct.sentSubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="btn-emerald-glow mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
                  >
                    <span>{ct.sendAnother}</span>
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmitWhatsApp}
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="text-2xl font-black text-ink">
                      {ct.formTitle}
                    </h2>
                    <p className="mt-1 text-sm text-coolgray">
                      {ct.formSubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-2 text-start">
                      <span className="block text-xs font-bold text-ink sm:text-sm">
                        {ct.nameLabel}
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={ct.namePlaceholder}
                        className="h-12 w-full rounded-xl border border-hairline bg-canvas/80 px-4 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
                      />
                    </label>

                    <label className="block space-y-2 text-start">
                      <span className="block text-xs font-bold text-ink sm:text-sm">
                        {lang === 'ar'
                          ? 'رقم الواتساب / الجوال (أو الإيميل)'
                          : 'WhatsApp / Mobile (or Email)'}
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={contactInfo}
                        onChange={(e) => setContactInfo(e.target.value)}
                        placeholder={
                          lang === 'ar'
                            ? '05xxxxxxxx أو +966...'
                            : '+966 5x xxx xxxx or email'
                        }
                        className="h-12 w-full rounded-xl border border-hairline bg-canvas/80 px-4 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
                      />
                    </label>
                  </div>

                  <label className="block space-y-2 text-start">
                    <span className="block text-xs font-bold text-ink sm:text-sm">
                      {ct.domainLabel}
                    </span>
                    <select
                      value={domainId}
                      onChange={(e) => setDomainId(e.target.value)}
                      className="h-12 w-full rounded-xl border border-hairline bg-canvas/80 px-4 text-sm text-ink transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
                    >
                      <option value="">{ct.generalOption}</option>
                      {BRAND_BENTO_DOMAINS.map((domain) => (
                        <option key={domain.id} value={domain.id}>
                          {domain.title[lang]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-2 text-start">
                    <span className="block text-xs font-bold text-ink sm:text-sm">
                      {ct.messageLabel}
                    </span>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={ct.messagePlaceholder}
                      className="w-full resize-y rounded-xl border border-hairline bg-canvas/80 p-4 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
                    />
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      className="btn-emerald-glow flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold sm:flex-1"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#42D6B0] dark:text-[#101820]" />
                      <span>{ct.sendWhatsapp}</span>
                      <Send className="h-4 w-4 shrink-0 text-[#42D6B0] dark:text-[#101820]" />
                    </button>

                    <button
                      type="button"
                      onClick={handleSendEmail}
                      className="btn-glass-outline flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold sm:flex-1"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#42D6B0]" />
                      <span>{ct.sendEmail}</span>
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </SpotlightCard>
        </div>
      </div>

      {/* UNIQUE CLOSING CTA BOX: Compact Instant Estimator Shortcut Card */}
      <div className="mt-10">
        <SpotlightCard className="p-6 sm:p-8">
          <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-start">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/12 px-3 py-1 text-xs font-extrabold text-deep dark:text-[#42D6B0]">
                <Calculator className="h-3.5 w-3.5" />
                <span>{ct.estimatorShortcutBadge}</span>
              </span>
              <h3 className="text-xl font-black text-ink sm:text-2xl">
                {ct.estimatorShortcutTitle}
              </h3>
              <p className="max-w-2xl text-sm text-coolgray">
                {ct.estimatorShortcutSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartProject()}
              className="btn-emerald-glow inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
            >
              <span>{ct.estimatorShortcutBtn}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
