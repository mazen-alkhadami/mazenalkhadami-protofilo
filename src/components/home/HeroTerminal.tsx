import { useEffect, useState, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

const FULL_CODE_LINES = [
  'const mazen = {',
  '  role: "Web & Software Developer",',
  '  builds: ["websites", "apps",',
  '           "digital experiences"],',
  '  motto: "Code • Create • Innovate",',
  '  available: true',
  '};',
  "// let's build yours next",
];

const FULL_TEXT = FULL_CODE_LINES.join('\n');

function renderHighlightedLine(line: string) {
  if (line.startsWith('//')) {
    return <span className="text-[#82939E]">{line}</span>;
  }

  if (line.startsWith('const ')) {
    return (
      <>
        <span className="font-bold text-[#1D3444] dark:text-[#42D6B0]">
          const
        </span>{' '}
        <span className="text-[#101820] dark:text-[#F1F4F6]">mazen = {'{'}</span>
      </>
    );
  }

  if (line.includes('available:')) {
    return (
      <>
        <span className="text-[#101820] dark:text-[#F1F4F6]">
          {'  '}available:{' '}
        </span>
        <span className="font-bold text-[#1D3444] dark:text-[#42D6B0]">
          {line.split('available: ')[1] ?? ''}
        </span>
      </>
    );
  }

  const parts = line.split(/("[^"]*")/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('"') && part.endsWith('"') ? (
          <span
            key={i}
            className="font-semibold text-[#1D3444] dark:text-[#42D6B0]"
          >
            {part}
          </span>
        ) : (
          <span key={i} className="text-[#82939E] dark:text-[#F1F4F6]/80">
            {part}
          </span>
        ),
      )}
    </>
  );
}

export function HeroTerminal() {
  const reduceMotion = useReducedMotion();
  const [typedCount, setTypedCount] = useState(
    reduceMotion ? FULL_TEXT.length : 0,
  );

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 180, damping: 20 });
  const springY = useSpring(rawY, { stiffness: 180, damping: 20 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [5, -5]);

  useEffect(() => {
    if (reduceMotion) {
      setTypedCount(FULL_TEXT.length);
      return;
    }

    let index = 0;
    const interval = window.setInterval(() => {
      index += 2;
      if (index >= FULL_TEXT.length) {
        setTypedCount(FULL_TEXT.length);
        window.clearInterval(interval);
      } else {
        setTypedCount(index);
      }
    }, 18);

    return () => window.clearInterval(interval);
  }, [reduceMotion]);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(px);
    rawY.set(py);
  }

  function handleMouseLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  const visibleCode = FULL_TEXT.slice(0, typedCount);
  const visibleLines = visibleCode.split('\n');
  const isTypingDone = typedCount >= FULL_TEXT.length;

  return (
    <div
      className="relative"
      style={{ perspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Subtle brand-aligned ambient glow behind terminal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-[#1D3444]/15 via-[#42D6B0]/20 to-transparent blur-2xl dark:from-[#42D6B0]/20 dark:via-[#1D3444]/30"
      />

      <motion.div
        dir="ltr"
        style={reduceMotion ? undefined : { rotateX, rotateY }}
        className="overflow-hidden rounded-3xl border border-[#1D3444]/12 bg-white/90 text-left shadow-glass-hover backdrop-blur-2xl dark:border-[#82939E]/25 dark:bg-[#1D3444]/80"
      >
        {/* Terminal top bar */}
        <div className="flex items-center justify-between border-b border-hairline bg-[#F1F4F6]/85 px-4 py-3 dark:bg-[#101820]/75">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#42D6B0]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#82939E]/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#1D3444]/35 dark:bg-[#F1F4F6]/30" />
          </div>
          <span className="font-mono text-xs font-medium text-coolgray">
            mazen.config.ts
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-deep dark:text-mint">
            <span className="h-1.5 w-1.5 rounded-full bg-[#42D6B0]" />
            TS
          </span>
        </div>

        {/* Code body */}
        <pre className="min-h-[228px] overflow-x-auto p-5 font-mono text-[13px] leading-[1.8] sm:p-6 sm:text-sm">
          <code>
            {visibleLines.map((line, idx) => (
              <div key={idx} className="whitespace-pre">
                {renderHighlightedLine(line)}
                {idx === visibleLines.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`ms-1 inline-block h-4 w-2 align-middle bg-[#42D6B0] ${
                      isTypingDone ? 'animate-pulse' : ''
                    }`}
                  />
                )}
              </div>
            ))}
          </code>
        </pre>
      </motion.div>
    </div>
  );
}
