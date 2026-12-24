import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { TechBrandIcon } from './TechBrandIcon';

interface DockTool {
  label: string;
  slug: string;
}

const DOCK_TOOLS: readonly DockTool[] = [
  { label: 'Adobe Illustrator', slug: 'illustrator' },
  { label: 'Figma', slug: 'figma' },
  { label: 'React', slug: 'react' },
  { label: 'Next.js', slug: 'nextjs' },
  { label: 'TypeScript', slug: 'typescript' },
  { label: 'Tailwind CSS', slug: 'tailwindcss' },
  { label: 'Flutter', slug: 'flutter' },
  { label: 'Supabase', slug: 'supabase' },
];

function DockIconItem({
  tool,
  mouseX,
  enableMagnify,
}: {
  tool: DockTool;
  mouseX: MotionValue<number>;
  enableMagnify: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  // Zero-reflow GPU transforms: max 1.25x scale & -6px lift inside 20px gap
  const scaleSync = useTransform(distance, [-135, 0, 135], [1, 1.25, 1]);
  const ySync = useTransform(distance, [-135, 0, 135], [0, -6, 0]);

  const scale = useSpring(scaleSync, {
    stiffness: 320,
    damping: 24,
    mass: 0.4,
  });
  const y = useSpring(ySync, {
    stiffness: 320,
    damping: 24,
    mass: 0.4,
  });

  return (
    <div className="relative flex shrink-0 items-center justify-center">
      {/* Absolute Tooltip Pill — zero layout impact */}
      <div
        role="tooltip"
        className={`pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#42D6B0]/40 bg-[#101820] px-3 py-1 font-sans-en text-[11px] font-bold text-[#42D6B0] shadow-md transition-opacity duration-150 dark:bg-[#42D6B0] dark:text-[#101820] ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {tool.label}
      </div>

      <motion.div
        ref={ref}
        style={
          enableMagnify
            ? { scale, y, willChange: 'transform' }
            : undefined
        }
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={tool.label}
        className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-[#1D3444]/12 bg-[#FFFFFF]/95 text-[#1D3444] shadow-sm transition-colors hover:border-[#42D6B0] dark:border-[#42D6B0]/25 dark:bg-[#101820]/85 dark:text-[#F1F4F6]"
      >
        <TechBrandIcon slug={tool.slug} className="h-6 w-6" />
      </motion.div>
    </div>
  );
}

export function TechDock({ className = '' }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const mouseX = useMotionValue(Infinity);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enableMagnify = finePointer && !reduceMotion;

  return (
    <div className={`flex justify-center ${className}`}>
      <div
        dir="ltr"
        onMouseMove={(e) => {
          if (enableMagnify) mouseX.set(e.clientX);
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="grid grid-cols-4 gap-3 rounded-3xl border border-[#1D3444]/12 bg-[#FFFFFF]/90 p-3.5 shadow-glass backdrop-blur-md dark:border-[#42D6B0]/25 dark:bg-[#1D3444]/85 sm:inline-flex sm:h-[88px] sm:items-center sm:justify-center sm:gap-5 sm:px-6 sm:py-0"
      >
        {DOCK_TOOLS.map((tool) => (
          <DockIconItem
            key={tool.slug}
            tool={tool}
            mouseX={mouseX}
            enableMagnify={enableMagnify}
          />
        ))}
      </div>
    </div>
  );
}
