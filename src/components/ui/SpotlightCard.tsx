import type { MouseEvent, ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  glowHighlight?: boolean;
  layout?: boolean;
}

export function SpotlightCard({
  children,
  className = "",
  glowHighlight = false,
  layout = false,
}: SpotlightCardProps) {
  const { isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const spotlightColor = isDark
    ? "rgba(66, 214, 176, 0.20)"
    : "rgba(66, 214, 176, 0.24)";

  const spotlightBg = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 74%)`;

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  return (
    <motion.div
      layout={layout}
      onMouseMove={handleMouseMove}
      className={`surface-card group/spot relative overflow-hidden rounded-3xl ${
        glowHighlight ? "border-[#42D6B0]/45" : ""
      } ${className}`}
    >
      {glowHighlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-20 -top-20 h-60 w-60 rounded-full bg-[#42D6B0]/20 blur-3xl dark:bg-[#42D6B0]/18"
        />
      )}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
          style={{ background: spotlightBg }}
        />
      )}

      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </motion.div>
  );
}
