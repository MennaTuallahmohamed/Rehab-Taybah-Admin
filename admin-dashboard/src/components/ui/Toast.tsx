'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const toneConfig: Record<ToastTone, { icon: IconName; classes: string }> = {
  success: { icon: 'badgeCheck', classes: 'border-emerald-500/30 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/70 dark:text-emerald-100' },
  error: { icon: 'alert', classes: 'border-rose-500/30 bg-rose-50 text-rose-950 dark:bg-rose-950/70 dark:text-rose-100' },
  info: { icon: 'sparkles', classes: 'border-sky-500/30 bg-sky-50 text-sky-950 dark:bg-sky-950/70 dark:text-sky-100' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const push = useCallback((tone: ToastTone, message: string) => {
    const id = ++counter.current;
    setItems((prev) => [...prev.slice(-3), { id, tone, message }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 4600);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push('success', message),
      error: (message) => push('error', message),
      info: (message) => push('info', message),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[120] flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2.5 md:left-6 md:translate-x-0" aria-live="polite" aria-atomic="false">
        {items.map((t) => {
          const cfg = toneConfig[t.tone];
          return (
            <div key={t.id} className={`toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur ${cfg.classes}`} role="status">
              <span className="mt-0.5 shrink-0">
                <Icon name={cfg.icon} size={19} />
              </span>
              <p className="text-sm font-bold leading-relaxed">{t.message}</p>
              <button
                type="button"
                className="ms-auto rounded-full p-1 opacity-60 transition hover:opacity-100"
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
                aria-label="إغلاق التنبيه"
              >
                <Icon name="close" size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      success: () => undefined,
      error: () => undefined,
      info: () => undefined,
    };
  }
  return ctx;
}
