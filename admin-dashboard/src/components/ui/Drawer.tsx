'use client';

import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from './Icon';

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = 'sm:max-w-[34rem]',
  tone = 'surface',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
  tone?: 'surface' | 'pine';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div className={cn('fixed inset-0 z-[100]', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="إغلاق اللوحة"
        onClick={onClose}
        className={cn(
          'absolute inset-0 bg-pine-deep/45 backdrop-blur-[2px] transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'absolute inset-y-0 left-0 flex w-full flex-col overflow-hidden shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.22,.8,.3,1)]',
          widthClass,
          tone === 'surface' ? 'bg-surface text-ink' : 'bg-pine text-ivory',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <header className={cn('flex items-start gap-3 border-b px-5 py-4', tone === 'surface' ? 'border-line' : 'border-white/10')}>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-extrabold">{title}</h2>
            {subtitle && <p className={cn('mt-0.5 text-[0.8rem]', tone === 'surface' ? 'text-ink-soft' : 'text-ivory/65')}>{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="icon-btn shrink-0" aria-label="إغلاق">
            <Icon name="close" size={18} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className={cn('border-t px-5 py-3.5', tone === 'surface' ? 'border-line bg-surface-2' : 'border-white/10 bg-black/10')}>{footer}</footer>}
      </section>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'تأكيد',
  busy = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[110] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-pine-deep/50 backdrop-blur-sm" onClick={onClose} />
      <div className="toast-in relative w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl">
        <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200">
          <Icon name="alert" size={24} />
        </div>
        <h3 className="text-lg font-extrabold">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{message}</p>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-soft flex-1" onClick={onClose} disabled={busy}>
            إلغاء
          </button>
          <button type="button" className="btn btn-danger flex-1" onClick={onConfirm} disabled={busy}>
            {busy ? 'جارٍ التنفيذ…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
