import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

function formatRiyadhTime(lang: 'ar' | 'en'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'en-GB' : 'en-US', {
      timeZone: 'Asia/Riyadh',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: lang === 'en',
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function LiveLocalTime({ className = '' }: { className?: string }) {
  const { lang } = useLanguage();
  const [timeStr, setTimeStr] = useState<string>(() => formatRiyadhTime(lang));

  useEffect(() => {
    setTimeStr(formatRiyadhTime(lang));
    const id = window.setInterval(() => {
      setTimeStr(formatRiyadhTime(lang));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lang]);

  return (
    <div
      className={`glass-card inline-flex flex-wrap items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#FFFFFF]/90 px-3.5 py-1.5 text-[12px] font-semibold text-[#101820] shadow-sm dark:bg-[#1D3444]/80 dark:text-[#F1F4F6] sm:text-[13px] ${className}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#42D6B0] opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#42D6B0]" />
      </span>
      <span className="text-[#1D3444] dark:text-[#F1F4F6]/90">
        {lang === 'ar' ? 'متاح الآن · الرياض / صنعاء' : 'Available · Riyadh / Sana’a'}
      </span>
      <span aria-hidden="true" className="text-[#82939E]/60">
        ·
      </span>
      <span
        dir="ltr"
        className="inline-flex items-center gap-1 font-mono font-bold text-[#101820] tabular-nums dark:text-[#42D6B0]"
      >
        <Clock className="h-3.5 w-3.5 text-[#42D6B0]" />
        <span>{timeStr}</span>
        <span className="text-[10px] font-semibold text-[#82939E]">GMT+3</span>
      </span>
    </div>
  );
}
