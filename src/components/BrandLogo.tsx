import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<BrandLogoProps['size']>,
  { frame: string; img: string; text: string; gap: string }
> = {
  sm: { frame: 'h-9 w-9 rounded-xl', img: 'h-5 w-auto', text: 'text-base', gap: 'gap-2.5' },
  md: { frame: 'h-10 w-10 rounded-xl', img: 'h-6 w-auto', text: 'text-lg', gap: 'gap-3' },
  lg: { frame: 'h-12 w-12 rounded-2xl', img: 'h-7 w-auto', text: 'text-xl', gap: 'gap-3.5' },
};

export function BrandLogo({
  size = 'md',
  href = '#/home',
  onClick,
  className = '',
}: BrandLogoProps) {
  const { lang } = useLanguage();
  const { isDark } = useTheme();
  const styles = SIZE_CLASSES[size];

  const brandName = lang === 'ar' ? 'مازن الخضمي' : 'Mazen Alkhadami';
  const markSrc = isDark
    ? '/images/brand/logo-mark-dark.png'
    : '/images/brand/logo-mark-light.png';

  return (
    <a
      href={href}
      onClick={onClick}
      className={`group inline-flex items-center ${styles.gap} select-none focus-visible:rounded-xl ${className}`}
      aria-label={brandName}
    >
      <span
        className={`relative flex ${styles.frame} shrink-0 items-center justify-center overflow-hidden border border-[#1D3444]/15 bg-[#FFFFFF]/95 p-1.5 shadow-glass transition-all duration-300 group-hover:scale-[1.04] group-hover:border-[#42D6B0] group-hover:shadow-emerald-glow dark:border-[#42D6B0]/35 dark:bg-[#1D3444]/85`}
      >
        <img
          src={markSrc}
          alt=""
          aria-hidden="true"
          className={`${styles.img} max-w-full object-contain`}
        />
      </span>

      <span
        className={`${styles.text} ${
          lang === 'ar' ? 'brand-name-ar' : ''
        } font-extrabold tracking-tight text-[#101820] transition-colors duration-200 group-hover:text-[#1D3444] dark:text-[#F1F4F6] dark:group-hover:text-[#42D6B0]`}
      >
        {lang === 'ar' ? (
          brandName
        ) : (
          <>
            <span className="sm:hidden">MAZEN</span>
            <span className="hidden sm:inline">{brandName}</span>
          </>
        )}
      </span>
    </a>
  );
}
