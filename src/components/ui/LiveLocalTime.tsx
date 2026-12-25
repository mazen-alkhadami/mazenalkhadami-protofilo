import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';

function formatLocalTime(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Riyadh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function LiveLocalTime({
  className = '',
  showStatus = true,
}: {
  className?: string;
  showStatus?: boolean;
}) {
  const { lang } = useLanguage();
  const { isAvailable } = usePortfolioData();
  const [timeStr, setTimeStr] = useState<string>(() => formatLocalTime());

  useEffect(() => {
    setTimeStr(formatLocalTime());
    const id = window.setInterval(() => {
      setTimeStr(formatLocalTime());
    }, 20000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className={`glass-card inline-flex flex-wrap items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#FFFFFF]/95 px-3.5 py-1.5 text-[12px] font-semibold text-[#101820] shadow-sm dark:bg-[#1D3444]/90 dark:text-[#F1F4F6] sm:text-[13px] ${className}`}
    >
      {showStatus && (
        <>
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#42D6B0] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#42D6B0]" />
          </span>
          <span className="text-[#1D3444] dark:text-[#F1F4F6]/90">
            {isAvailable
              ? lang === 'ar'
                ? 'متاح الآن'
                : 'Available Now'
              : lang === 'ar'
                ? 'مشغول حالياً'
                : 'Currently Busy'}
          </span>
          <span aria-hidden="true" className="text-[#82939E]/60">
            ·
          </span>
        </>
      )}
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
