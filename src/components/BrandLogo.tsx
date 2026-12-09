import { useId } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<BrandLogoProps['size']>,
  { frame: string; svg: string; text: string; gap: string }
> = {
  sm: { frame: 'h-9 w-9 rounded-xl', svg: 'h-5 w-5', text: 'text-base', gap: 'gap-2.5' },
  md: { frame: 'h-10 w-10 rounded-xl', svg: 'h-6 w-6', text: 'text-lg', gap: 'gap-3' },
  lg: { frame: 'h-12 w-12 rounded-2xl', svg: 'h-7 w-7', text: 'text-xl', gap: 'gap-3.5' },
};

export function BrandLogo({
  size = 'md',
  href = '#/home',
  onClick,
  className = '',
}: BrandLogoProps) {
  const { lang } = useLanguage();
  const uid = useId().replace(/:/g, '');
  const gradLeft = `m-left-${uid}`;
  const gradRight = `m-right-${uid}`;
  const gradBevel = `m-bevel-${uid}`;
  const styles = SIZE_CLASSES[size];

  const brandName = lang === 'ar' ? 'مازن الخضمي' : 'Mazen Alkhadami';

  return (
    <a
      href={href}
      onClick={onClick}
      className={`group inline-flex items-center ${styles.gap} select-none focus-visible:rounded-xl ${className}`}
      aria-label={brandName}
    >
      <span
        className={`relative flex ${styles.frame} shrink-0 items-center justify-center overflow-hidden border border-[#42D6B0]/35 bg-[#101820] shadow-glass transition-all duration-300 group-hover:scale-[1.04] group-hover:border-[#42D6B0] group-hover:shadow-emerald-glow dark:bg-[#1D3444]`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={styles.svg}
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradLeft}
              x1="8"
              y1="38"
              x2="24"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#1D3444" />
              <stop offset="100%" stopColor="#42D6B0" />
            </linearGradient>
            <linearGradient
              id={gradRight}
              x1="24"
              y1="26"
              x2="40"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#42D6B0" />
              <stop offset="100%" stopColor="#F1F4F6" />
            </linearGradient>
            <linearGradient
              id={gradBevel}
              x1="24"
              y1="18"
              x2="38"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F1F4F6" />
              <stop offset="100%" stopColor="#82939E" />
            </linearGradient>
          </defs>

          {/* Left sculpted architectural ribbon */}
          <path
            d="M8 38V11.5L13.5 9L24 23.2L19.8 29L13.8 20.6V38H8Z"
            fill={`url(#${gradLeft})`}
          />

          {/* Subtle center depth notch */}
          <path
            d="M24 23.2L27.5 28L24 33L19.8 29L24 23.2Z"
            fill="#101820"
            fillOpacity="0.45"
          />

          {/* Right sweeping Electric Mint diagonal + pillar */}
          <path
            d="M24 23.2L34.5 9L40 11.5V38H34.2V20.6L24 34.4L19.8 29L24 23.2Z"
            fill={`url(#${gradRight})`}
          />

          {/* Crisp luminous inner fold edge */}
          <path
            d="M34.2 20.6L40 11.5V38H34.2V20.6Z"
            fill={`url(#${gradBevel})`}
            fillOpacity="0.88"
          />
        </svg>
      </span>

      <span
        className={`${styles.text} ${
          lang === 'ar' ? 'brand-name-ar' : ''
        } font-extrabold tracking-tight text-ink transition-colors duration-200 group-hover:text-mint`}
      >
        {brandName}
      </span>
    </a>
  );
}
