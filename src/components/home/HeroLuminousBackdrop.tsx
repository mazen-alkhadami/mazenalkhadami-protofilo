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

const GPU_LAYER = { willChange: 'transform, opacity' } as const;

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

    const isMobile =
      window.innerWidth < 768 ||
      window.matchMedia('(pointer: coarse)').matches;
    const particleCount = isMobile ? 14 : 28;
    const linkDistance = isMobile ? 90 : 115;

    let width = container.clientWidth || 1200;
    let height = container.clientHeight || 720;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resize = () => {
      width = container.clientWidth || 1200;
      height = container.clientHeight || 720;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particles: Particle[] = Array.from(
      { length: particleCount },
      (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.28,
        radius: 1.1 + Math.random() * 2.1,
        alpha: 0.3 + Math.random() * 0.5,
        mint: i % 3 !== 0,
      }),
    );

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (advance) {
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

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDistance) {
            const opacity =
              (1 - dist / linkDistance) * (isDark ? 0.22 : 0.14);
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

    // Reduced motion: single static frame only
    if (reduceMotion) {
      drawFrame(false);
      const roStatic = new ResizeObserver(() => {
        resize();
        drawFrame(false);
      });
      roStatic.observe(container);
      return () => roStatic.disconnect();
    }

    let rafId = 0;
    let isInView = true;

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId || !isInView || document.hidden) return;
      const tick = () => {
        if (!isInView || document.hidden) {
          rafId = 0;
          return;
        }
        drawFrame(true);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    startLoop();

    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView) startLoop();
        else stopLoop();
      },
      { threshold: 0 },
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const ro = new ResizeObserver(() => resize());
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
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('mousemove', handleWindowMouseMove);
    };
  }, [isDark, reduceMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute -top-6 bottom-0 left-1/2 z-0 w-screen -translate-x-1/2 overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)',
      }}
    >
      {/* Central luminous focal bloom (radial-gradient, transform/opacity only) */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [1, 1.12, 0.97, 1],
                opacity: isDark ? [0.8, 1, 0.85, 0.8] : [0.65, 0.9, 0.7, 0.65],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        style={{
          ...GPU_LAYER,
          background:
            'radial-gradient(closest-side, rgba(66,214,176,0.42), rgba(66,214,176,0.12) 55%, transparent 100%)',
        }}
        className="absolute left-1/2 top-10 h-[420px] w-[760px] -translate-x-1/2 rounded-full sm:h-[520px] sm:w-[980px]"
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
        style={{
          ...GPU_LAYER,
          background: isDark
            ? 'radial-gradient(closest-side, rgba(29,52,68,0.95), rgba(66,214,176,0.22) 55%, transparent 100%)'
            : 'radial-gradient(closest-side, rgba(66,214,176,0.34), rgba(29,52,68,0.12) 55%, transparent 100%)',
        }}
        className="absolute left-[8%] top-24 h-[320px] w-[640px] rounded-full"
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
        style={{
          ...GPU_LAYER,
          background: isDark
            ? 'radial-gradient(closest-side, rgba(66,214,176,0.3), rgba(29,52,68,0.8) 60%, transparent 100%)'
            : 'radial-gradient(closest-side, rgba(29,52,68,0.2), rgba(66,214,176,0.2) 58%, transparent 100%)',
        }}
        className="absolute right-[6%] top-36 h-[340px] w-[620px] rounded-full"
      />

      {/* Flowing SVG light ribbon arcs */}
      <motion.svg
        viewBox="0 0 1200 520"
        fill="none"
        preserveAspectRatio="none"
        animate={reduceMotion ? undefined : { y: [0, -10, 8, 0] }}
        transition={{
          duration: 14,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
        style={GPU_LAYER}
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

      {/* Live floating stardust particle canvas (desktop ~28, mobile ~14) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
