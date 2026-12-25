import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface ReviewSubmissionFormProps {
  onSubmitted?: () => void;
  compact?: boolean;
}

const MAX_QUOTE_LEN = 600;

export function ReviewSubmissionForm({
  onSubmitted,
  compact = false,
}: ReviewSubmissionFormProps) {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [clientName, setClientName] = useState('');
  const [roleOrCompany, setRoleOrCompany] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [quote, setQuote] = useState('');
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = clientName.trim();
    const cleanQuote = quote.trim();
    if (cleanName.length < 2) {
      setError(
        isAr
          ? 'يرجى إدخال اسمك (حرفين على الأقل).'
          : 'Please enter your name (at least 2 characters).',
      );
      return;
    }
    if (cleanQuote.length < 10) {
      setError(
        isAr
          ? 'يرجى كتابة رأيك (10 أحرف على الأقل).'
          : 'Please write at least 10 characters.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: cleanName,
          client_role: roleOrCompany.trim(),
          quote: cleanQuote,
          rating,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(
          data.error ||
            (isAr ? 'تعذر إرسال التقييم، حاول مجدداً.' : 'Failed to submit review.'),
        );
      }

      setSubmitted(true);
      onSubmitted?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إرسال التقييم.'
            : 'Failed to submit review.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#42D6B0]/40 bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <p className="max-w-md text-sm font-bold leading-relaxed text-ink sm:text-base">
          {isAr
            ? 'شكراً لمشاركتك! تم استلام رأيك بنجاح وسيظهر في الموقع فور مراجعته واعتماده.'
            : 'Thank you! Your review has been received and will appear once approved.'}
        </p>
      </div>
    );
  }

  const activeStars = hoverRating ?? rating;

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 text-start">
      {/* Hidden Honeypot Field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className={`grid grid-cols-1 gap-3.5 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2'}`}>
        <label className="block space-y-1.5">
          <span className="block text-xs font-bold text-ink">
            {isAr ? 'الاسم *' : 'Name *'}
          </span>
          <input
            type="text"
            required
            maxLength={80}
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder={isAr ? 'اسمك الكريم' : 'Your full name'}
            className="h-11 w-full rounded-xl border border-hairline bg-canvas/80 px-3.5 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block text-xs font-bold text-ink">
            {isAr ? 'الصفة أو الشركة (اختياري)' : 'Role or Company (optional)'}
          </span>
          <input
            type="text"
            maxLength={80}
            value={roleOrCompany}
            onChange={(e) => setRoleOrCompany(e.target.value)}
            placeholder={isAr ? 'مثال: مؤسس متجر، مدير تسويق' : 'e.g. Founder, Marketing Lead'}
            className="h-11 w-full rounded-xl border border-hairline bg-canvas/80 px-3.5 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
          />
        </label>
      </div>

      {/* Interactive 1-5 Star Rating */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-canvas/60 px-3.5 py-2.5 dark:bg-[#101820]/50">
        <span className="text-xs font-bold text-ink">
          {isAr ? 'تقييمك للتجربة' : 'Your Rating'}
        </span>
        <div
          className="flex items-center gap-1"
          onMouseLeave={() => setHoverRating(null)}
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = star <= activeStars;
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onClick={() => setRating(star)}
                aria-label={`${star} / 5`}
                className="rounded-lg p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-5 w-5 transition-colors ${
                    filled
                      ? 'fill-[#42D6B0] text-[#42D6B0]'
                      : 'text-coolgray/40'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Review Textarea */}
      <label className="block space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-ink">
            {isAr ? 'رأيك أو تعليقك *' : 'Your Review *'}
          </span>
          <span dir="ltr" className="font-mono text-[11px] text-coolgray">
            {quote.length} / {MAX_QUOTE_LEN}
          </span>
        </div>
        <textarea
          required
          rows={compact ? 3 : 4}
          maxLength={MAX_QUOTE_LEN}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder={
            isAr
              ? 'شاركنا انطباعك عن جودة العمل، التواصل، والنتيجة النهائية...'
              : 'Share your experience with the work quality, communication, and final results...'
          }
          className="w-full rounded-xl border border-hairline bg-canvas/80 px-3.5 py-2.5 text-sm text-ink placeholder:text-coolgray transition-colors focus:border-[#42D6B0] focus:outline-none dark:bg-[#101820]/65"
        />
      </label>

      {error && (
        <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-500 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="btn-emerald-glow inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-extrabold disabled:opacity-50 sm:text-sm"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>
            {submitting
              ? isAr
                ? 'جاري الإرسال...'
                : 'Submitting...'
              : isAr
                ? 'إرسال الرأي'
                : 'Submit Review'}
          </span>
        </button>
      </div>
    </form>
  );
}
