export function AmbientBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Lightweight static radial-gradient atmosphere (zero continuous GPU blur layers) */}
      <div
        className="absolute inset-0 opacity-90 dark:opacity-100"
        style={{
          background: [
            'radial-gradient(ellipse 85% 50% at 50% -10%, rgba(66, 214, 176, 0.16), transparent 70%)',
            'radial-gradient(circle 420px at 10% 18%, rgba(66, 214, 176, 0.12), transparent 72%)',
            'radial-gradient(circle 460px at 90% 42%, rgba(29, 52, 68, 0.14), transparent 74%)',
            'radial-gradient(ellipse 65% 40% at 35% 96%, rgba(66, 214, 176, 0.11), transparent 72%)',
          ].join(', '),
        }}
      />

      {/* Crisp static geometric silk light ribbons */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-40 dark:opacity-40"
      >
        <defs>
          <linearGradient id="ribbon-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D3444" stopOpacity="0" />
            <stop offset="45%" stopColor="#42D6B0" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#1D3444" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ribbon-b" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#42D6B0" stopOpacity="0" />
            <stop offset="55%" stopColor="#1D3444" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#42D6B0" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-120 260 C 260 140, 620 410, 980 230 C 1200 120, 1360 190, 1560 150"
          stroke="url(#ribbon-a)"
          strokeWidth="1.5"
        />
        <path
          d="M-100 540 C 310 640, 680 390, 1080 560 C 1280 645, 1410 510, 1560 470"
          stroke="url(#ribbon-b)"
          strokeWidth="1.25"
        />
        <path
          d="M-80 760 C 340 690, 740 830, 1140 700 C 1320 640, 1440 720, 1560 690"
          stroke="url(#ribbon-a)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
