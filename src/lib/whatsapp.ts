const ARABIC_DIGITS = /[\u0660-\u0669]/g;
const PERSIAN_DIGITS = /[\u06F0-\u06F9]/g;

function toAsciiDigits(input: string): string {
  return input
    .replace(ARABIC_DIGITS, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(PERSIAN_DIGITS, (ch) => String(ch.charCodeAt(0) - 0x06f0));
}

/**
 * Normalizes a client phone/WhatsApp number for wa.me links.
 * Returns null if the input is an email or not a valid phone (>= 8 digits).
 */
export function normalizeWhatsAppPhone(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('@')) return null;

  const ascii = toAsciiDigits(trimmed);
  let digits = ascii.replace(/\D/g, '');
  if (!digits) return null;

  // Strip international 00 prefix
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Saudi mobile formats: 05xxxxxxxx -> 9665xxxxxxxx, 5xxxxxxxx -> 9665xxxxxxxx
  if (digits.startsWith('05') && digits.length === 10) {
    return `966${digits.slice(1)}`;
  }
  if (digits.startsWith('5') && digits.length === 9) {
    return `966${digits}`;
  }

  return digits.length >= 8 ? digits : null;
}

export function extractClientPhone(
  contactInfo: string,
  briefJson?: Record<string, unknown> | null,
): string | null {
  const direct = normalizeWhatsAppPhone(contactInfo);
  if (direct) return direct;

  if (briefJson) {
    for (const key of ['phone', 'whatsapp', 'mobile', 'contact']) {
      const val = briefJson[key];
      if (typeof val === 'string') {
        const parsed = normalizeWhatsAppPhone(val);
        if (parsed) return parsed;
      }
    }
  }
  return null;
}

export function extractClientEmail(contactInfo: string): string | null {
  const trimmed = contactInfo.trim();
  if (!trimmed.includes('@')) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

export function buildClientWhatsAppReplyUrl(
  normalizedPhone: string,
  clientName: string,
  projectType?: string | null,
): string {
  const projectLabel = projectType || 'مشروعك';
  const text = `مرحباً ${clientName}، شكراً لتواصلك مع مازن الخضمي بخصوص (${projectLabel}). يسعدنا مناقشة التفاصيل معك الآن.`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
}

export function buildClientEmailReplyUrl(
  email: string,
  clientName: string,
  projectType?: string | null,
): string {
  const projectLabel = projectType || 'مشروعك';
  const subject = `رد بخصوص طلبك: ${projectLabel} — مازن الخضمي`;
  const body = `مرحباً ${clientName}،\n\nشكراً لتواصلك مع مازن الخضمي بخصوص (${projectLabel}). يسعدنا مناقشة التفاصيل معك.\n\nتحياتي،\nمازن الخضمي`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
