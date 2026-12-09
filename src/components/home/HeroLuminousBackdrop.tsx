import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  mint: boolean;
}

export function HeroLuminousBackdrop() {
  const { isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 1200;
    let height = container.clientHeight || 720;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 1200;
      height = container.clientHeight || 720;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particleCount = 44;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.28,
      radius: 1.1 + Math.random() * 2.1,
      alpha: 0.3 + Math.random() * 0.5,
      mint: i % 3 !== 0,
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointerRef.current.active) {
            const dx = pointerRef.current.x - p.x;
            const dy = pointerRef.current.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 400 && distSq < 26000) {
              p.x += dx * 0.0022;
              p.y += dy * 0.0022;
            }
          }

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const particleColor = p.mint
          ? `rgba(66, 214, 176, ${isDark ? p.alpha * 0.95 : p.alpha * 0.72})`
          : isDark
            ? `rgba(241, 244, 246, ${p.alpha * 0.52})`
            : `rgba(29, 52, 68, ${p.alpha * 0.36})`;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = particleColor;
        ctx.fill();

        // Subtle stardust links
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            const opacity =
              (1 - dist / 115) * (isDark ? 0.22 : 0.14);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(66, 214, 176, ${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    };

    let rafId = 0;
    const loop = () => {
      drawFrame();
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    loop();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) drawFrame();
    });
    ro.observe(container);

    const handleWindowMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      } else {
        pointerRef.current.active = false;
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove, {
      passive: true,
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('mousemove', handleWindowMouseMove);
    };
  }, [isDark, reduceMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-6 -top-6 bottom-0 z-0 overflow-hidden sm:-inset-x-12"
      style={{
        maskImage:
          'linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)',
      }}
    >
      {/* Central hypnotic luminous focal bloom */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [1, 1.12, 0.97, 1],
                opacity: isDark ? [0.55, 0.78, 0.6, 0.55] : [0.35, 0.52, 0.38, 0.35],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        className="absolute left-1/2 top-16 h-[340px] w-[620px] -translate-x-1/2 rounded-full bg-[#42D6B0]/28 blur-[110px] dark:bg-[#42D6B0]/28 sm:h-[420px] sm:w-[820px]"
      />

      {/* Volumetric sweeping aurora band 1 */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [-40, 60, -20],
                y: [0, -28, 16],
                rotate: [-8, 6, -4],
                scale: [1, 1.08, 0.96],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        className="absolute left-[12%] top-28 h-[240px] w-[520px] rounded-full bg-gradient-to-r from-[#1D3444]/25 via-[#42D6B0]/35 to-transparent blur-[95px] dark:from-[#1D3444]/85 dark:via-[#42D6B0]/32"
      />

      {/* Volumetric sweeping aurora band 2 */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [45, -55, 25],
                y: [10, 32, -18],
                rotate: [10, -5, 8],
                scale: [0.96, 1.1, 1],
              }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        className="absolute right-[10%] top-40 h-[260px] w-[500px] rounded-full bg-gradient-to-l from-[#42D6B0]/25 via-[#1D3444]/20 to-transparent blur-[100px] dark:from-[#42D6B0]/26 dark:via-[#1D3444]/80"
      />

      {/* Flowing SVG light ribbon arc behind Hero */}
      <motion.svg
        viewBox="0 0 1200 520"
        fill="none"
        preserveAspectRatio="none"
        animate={
          reduceMotion
            ? undefined
            : {
                y: [0, -10, 8, 0],
              }
        }
        transition={{
          duration: 14,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        className="absolute inset-0 h-full w-full opacity-55 dark:opacity-75"
      >
        <defs>
          <linearGradient id="hero-arc-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D3444" stopOpacity="0" />
            <stop offset="50%" stopColor="#42D6B0" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1D3444" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-60 220 C 240 80, 480 340, 760 180 C 960 70, 1100 190, 1260 130"
          stroke="url(#hero-arc-a)"
          strokeWidth="1.75"
        />
        <path
          d="M-40 320 C 280 410, 580 180, 880 320 C 1050 400, 1140 280, 1260 260"
          stroke="url(#hero-arc-a)"
          strokeWidth="1.25"
        />
      </motion.svg>

      {/* GPU-friendly interactive stardust particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
