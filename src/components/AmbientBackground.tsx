import { motion, useReducedMotion } from 'framer-motion';

const GPU_LAYER = { willChange: 'transform' } as const;

export function AmbientBackground() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top atmospheric Electric Mint aura */}
      <div
        className="absolute inset-0 opacity-90 dark:opacity-100"
        style={{
          background:
            'radial-gradient(ellipse 90% 55% at 50% -12%, rgba(66, 214, 176, 0.16), transparent 72%)',
        }}
      />

      {/* Drifting aurora wave 1 (radial-gradient + transform only) */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 56, -28, 0],
                y: [0, -34, 24, 0],
                scale: [1, 1.1, 0.95, 1],
              }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        style={{
          ...GPU_LAYER,
          background:
            'radial-gradient(closest-side, rgba(66,214,176,0.24), transparent 100%)',
        }}
        className="absolute -top-28 start-[-10%] h-[560px] w-[560px] rounded-full"
      />

      {/* Drifting aurora wave 2 */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, -48, 32, 0],
                y: [0, 38, -24, 0],
                scale: [1, 0.94, 1.08, 1],
              }
        }
        transition={{
          duration: 22,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        style={{
          ...GPU_LAYER,
          background:
            'radial-gradient(closest-side, rgba(29,52,68,0.2), transparent 100%)',
        }}
        className="absolute top-[34%] end-[-12%] h-[520px] w-[520px] rounded-full dark:opacity-100"
      />

      {/* Soft lower horizon mint glow */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 34, -34, 0],
                scale: [1, 1.08, 0.96, 1],
              }
        }
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        style={{
          ...GPU_LAYER,
          background:
            'radial-gradient(closest-side, rgba(66,214,176,0.18), transparent 100%)',
        }}
        className="absolute -bottom-32 start-[22%] h-[440px] w-[620px] rounded-full"
      />

      {/* Floating geometric silk light ribbons */}
      <motion.svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        animate={reduceMotion ? undefined : { y: [0, -14, 8, 0] }}
        transition={{
          duration: 18,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        style={GPU_LAYER}
        className="absolute inset-0 h-full w-full opacity-45"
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
      </motion.svg>
    </div>
  );
}
