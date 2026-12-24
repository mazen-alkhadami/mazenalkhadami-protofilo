import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';

export interface UndoToastItem {
  id: string;
  message: string;
  onUndo?: () => void;
}

export function useUndoToast() {
  const [toasts, setToasts] = useState<UndoToastItem[]>([]);
  const timers = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const t = timers.current.get(id);
    if (t) {
      window.clearTimeout(t);
      timers.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, onUndo?: () => void) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, onUndo }]);
      const timer = window.setTimeout(() => {
        dismiss(id);
      }, 5000);
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    const currentTimers = timers.current;
    return () => {
      currentTimers.forEach((timer) => window.clearTimeout(timer));
      currentTimers.clear();
    };
  }, []);

  return { toasts, pushToast, dismiss };
}

export function UndoToastStack({
  toasts,
  onDismiss,
}: {
  toasts: UndoToastItem[];
  onDismiss: (id: string) => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 start-5 z-[130] flex flex-col gap-2.5"
    >
      <AnimatePresence>
        {toasts.map((item) => (
          <motion.div
            key={item.id}
            initial={
              reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }
            }
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#42D6B0]/40 bg-[#101820]/95 px-4 py-3 text-xs font-bold text-[#F1F4F6] shadow-emerald-glow backdrop-blur-md sm:text-sm"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#42D6B0]" />
            <span>{item.message}</span>

            {item.onUndo && (
              <button
                type="button"
                onClick={() => {
                  item.onUndo?.();
                  onDismiss(item.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#42D6B0] px-2.5 py-1 text-xs font-extrabold text-[#101820] transition-opacity hover:opacity-90"
              >
                <RotateCcw className="h-3 w-3" />
                <span>تراجع</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label="إغلاق"
              className="text-[#82939E] hover:text-[#F1F4F6]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
