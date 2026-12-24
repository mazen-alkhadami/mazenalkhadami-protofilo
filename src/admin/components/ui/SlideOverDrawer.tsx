import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface SlideOverDrawerProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  size?: 'md' | 'xl';
  onClose: () => void;
  children: ReactNode;
}

export function SlideOverDrawer({
  isOpen,
  title,
  subtitle,
  size = 'md',
  onClose,
  children,
}: SlideOverDrawerProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[110] flex justify-end bg-[#101820]/70 backdrop-blur-sm"
        >
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { x: '-100%' }}
            animate={{ x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '-100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`flex h-full w-full flex-col border-e border-[#42D6B0]/25 bg-[#FFFFFF] text-[#101820] shadow-2xl dark:bg-[#101820] dark:text-[#F1F4F6] ${
              size === 'xl' ? 'max-w-5xl' : 'max-w-lg'
            }`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#82939E]/20 px-6 py-4">
              <div>
                <h2 className="text-lg font-extrabold">{title}</h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-[#82939E]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#82939E]/25 text-[#82939E] transition-colors hover:border-[#42D6B0] hover:text-[#42D6B0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
