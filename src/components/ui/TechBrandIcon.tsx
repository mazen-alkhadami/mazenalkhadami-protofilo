interface TechBrandIconProps {
  slug: string;
  className?: string;
}

export function TechBrandIcon({
  slug,
  className = 'h-4 w-4',
}: TechBrandIconProps) {
  switch (slug) {
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 3l1.45 16.2L12 21l6.55-1.8L20 3H4z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8 8h8l-.35 4H9l.25 3L12 16l2.75-1 .2-2"
            stroke="#42D6B0"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'css3':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 3l1.45 16.2L12 21l6.55-1.8L20 3H4z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M7.8 8h8.4l-4.2 3.8h3.8l-.6 4.2L12 17l-3.2-1-.2-1.8"
            stroke="#42D6B0"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="3.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M11 10.5v5.2a1.8 1.8 0 01-3.3.9M14.5 15.8c.5.7 1.2 1.1 2.1 1.1 1.1 0 1.8-.6 1.8-1.5 0-.9-.7-1.3-1.8-1.7-.9-.3-1.6-.7-1.6-1.6 0-.9.8-1.6 1.8-1.6.8 0 1.4.3 1.8.8"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="3.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7.5 11.2h5M10 11.2v6M14.2 16.4c.4.5 1.1.8 1.9.8 1 0 1.7-.5 1.7-1.3 0-.8-.6-1.2-1.7-1.5-.9-.3-1.5-.6-1.5-1.5 0-.8.7-1.5 1.7-1.5.7 0 1.3.2 1.6.6"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill="#42D6B0" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M9 16V8.5l7.8 9.7M15 8.5v4.8"
            stroke="#42D6B0"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'tailwindcss':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.5 10.5C8.4 7.7 10.3 6.5 12.8 6.5c3.4 0 3.9 2.5 5.6 2.9 1.1.3 2.1-.1 2.9-1.1-.9 2.8-2.8 4-5.3 4-3.4 0-3.9-2.5-5.6-2.9-1.1-.3-2.1.1-2.9 1.1zM3 16c.9-2.8 2.8-4 5.3-4 3.4 0 3.9 2.5 5.6 2.9 1.1.3 2.1-.1 2.9-1.1-.9 2.8-2.8 4-5.3 4-3.4 0-3.9-2.5-5.6-2.9-1.1-.3-2.1.1-2.9 1.1z"
            fill="#42D6B0"
          />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4l8-4.6z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14.2V9.8l5 4.4V9.8"
            stroke="#42D6B0"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'prisma':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.3 3.2L4.5 16.5l5.2 4.3 9.8-3.1-7.2-14.5z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12.3 3.2L9.7 20.8"
            stroke="#42D6B0"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6.5 10.5c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6c0 2.7-1.4 5-3.2 6.4v2.6h-4.6v-2.6C7.9 15.5 6.5 13.2 6.5 10.5z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="1" fill="#42D6B0" />
          <circle cx="14" cy="10" r="1" fill="#42D6B0" />
          <path
            d="M12 12.2v4.6"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'authjs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3l7 3v5.5c0 4.6-3 8.4-7 9.5-4-1.1-7-4.9-7-9.5V6l7-3z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11" r="2" fill="#42D6B0" />
          <path
            d="M12 13v2.8"
            stroke="#42D6B0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'zod':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 6.5h14L5.5 17.5H19"
            stroke="#42D6B0"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 12h4.5M16.5 12H21"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8L21.2 12 12 21.2 2.8 12 12 2.8z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="8.5" r="1.5" fill="#42D6B0" />
          <circle cx="12" cy="15.5" r="1.5" fill="#42D6B0" />
          <circle cx="15.5" cy="12" r="1.5" fill="#42D6B0" />
          <path
            d="M12 10v4M12 10l2.5 1.3"
            stroke="#42D6B0"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.93c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 015.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.15v3.19c0 .31.21.66.79.55A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
        </svg>
      );
    case 'npm':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="2.5"
            y="7"
            width="19"
            height="10"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M6.5 14V10h2.5v4M12 10v5M14.5 14V10h3.2v4M16.1 10v4"
            stroke="#42D6B0"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'wordpress':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M6.5 9.2l3.1 8.3 2.4-6.4 2.4 6.4 3.1-8.3"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 3h3v6H9a3 3 0 010-6zM12 3h3a3 3 0 010 6h-3V3z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M9 9h3v6H9a3 3 0 010-6zM9 15h3v3a3 3 0 01-3-3z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle cx="15" cy="12" r="3" fill="#42D6B0" />
        </svg>
      );
    case 'photoshop':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7.5 16V8.5h2.6a2.1 2.1 0 010 4.2H7.5M14.2 15.3c.5.5 1.2.7 2 .7 1 0 1.6-.4 1.6-1.1 0-.7-.6-1-1.5-1.2-.9-.2-1.6-.5-1.6-1.3 0-.8.7-1.4 1.6-1.4.6 0 1.1.2 1.5.5"
            stroke="#42D6B0"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'illustrator':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7.5 16L10 8.5 12.5 16M8.2 13.8h3.6M16 11.2V16"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="8.8" r="1" fill="#42D6B0" />
        </svg>
      );
    case 'aftereffects':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M6.8 16L9.1 8.5 11.4 16M7.4 13.8h3.3M13.6 13.5h4c0-1.4-.8-2.3-2-2.3s-2.1.9-2.1 2.4c0 1.5.9 2.4 2.2 2.4.7 0 1.3-.2 1.7-.6"
            stroke="#42D6B0"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'xd':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7.2 8.8l4.2 7.2M11.4 8.8l-4.2 7.2M17 8.5V16M17 12.2a2 2 0 100 3.8"
            stroke="#42D6B0"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'canva':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M15.4 9.3a4.2 4.2 0 100 5.4"
            stroke="#42D6B0"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14.2 3L5.2 12l2.8 2.8L19.8 3h-5.6z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M14.2 11.4l-4.8 4.8 4.8 4.8h5.6l-4.8-4.8 4.8-4.8h-5.6z"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M13.2 21.1c-.5.6-1.5.2-1.5-.6v-7.2h7.6c1 0 1.6 1.2.9 2l-7 5.8z"
            stroke="#42D6B0"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M10.8 2.9c.5-.6 1.5-.2 1.5.6v7.2H4.7c-1 0-1.6-1.2-.9-2l7-5.8z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <span className="h-2.5 w-2.5 rounded-full bg-[#42D6B0]" aria-hidden="true" />
      );
  }
}
