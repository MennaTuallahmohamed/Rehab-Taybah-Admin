'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { allNavItems } from '@/lib/modules';
import { THEME_KEY } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '@/components/ui/Icon';

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  icon: IconName;
  section: string;
  keywords?: string;
  run: () => void;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const go = (href: string) => () => {
      onClose();
      router.push(href);
    };
    const navItems: CommandItem[] = allNavItems.map((item) => ({
      id: `nav-${item.href}`,
      label: item.label,
      hint: item.href,
      icon: item.icon,
      section: 'الأقسام',
      run: go(item.href),
    }));
    const actions: CommandItem[] = [
      { id: 'new-trip', label: 'إضافة رحلة جديدة', hint: 'فتح نموذج الإضافة', icon: 'plus', section: 'إجراءات سريعة', keywords: 'رحلة جديدة', run: go('/trips?new=1') },
      { id: 'new-place', label: 'إضافة مزار', hint: 'فتح نموذج الإضافة', icon: 'mapPin', section: 'إجراءات سريعة', keywords: 'مزار مكان', run: go('/places?new=1') },
      { id: 'new-offer', label: 'إضافة عرض خصم', hint: 'فتح نموذج الإضافة', icon: 'percent', section: 'إجراءات سريعة', keywords: 'عرض خصم', run: go('/offers?new=1') },
      { id: 'new-coupon', label: 'إنشاء كوبون', hint: 'فتح نموذج الإضافة', icon: 'tags', section: 'إجراءات سريعة', keywords: 'كوبون كود', run: go('/coupons?new=1') },
      { id: 'new-post', label: 'كتابة منشور', hint: 'فتح نموذج الإضافة', icon: 'megaphone', section: 'إجراءات سريعة', keywords: 'منشور إعلان', run: go('/posts?new=1') },
      { id: 'notify', label: 'إرسال إشعار للعملاء', hint: 'فتح نموذج الإشعار', icon: 'bell', section: 'إجراءات سريعة', keywords: 'إشعار تنبيه', run: go('/notifications?new=1') },
      { id: 'pending', label: 'مراجعة الطلبات المعلقة', hint: 'فلترة الحجوزات', icon: 'ticket', section: 'إجراءات سريعة', keywords: 'حجوزات معلقة طلبات', run: go('/bookings?status=pending') },
      { id: 'reports', label: 'فتح تقرير الأداء', hint: 'تحليلات وإحصاءات', icon: 'chart', section: 'إجراءات سريعة', keywords: 'تقرير إيرادات', run: go('/reports') },
      {
        id: 'theme',
        label: 'تبديل الوضع الليلي',
        hint: 'فاتح / داكن',
        icon: 'moon',
        section: 'إجراءات سريعة',
        keywords: 'ليلي داكن ثيم',
        run: () => {
          const dark = !document.documentElement.classList.contains('dark');
          document.documentElement.classList.toggle('dark', dark);
          document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
          try {
            localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
          } catch {
            /* localStorage may be unavailable */
          }
          onClose();
        },
      },
      {
        id: 'logout',
        label: 'تسجيل الخروج',
        hint: 'إنهاء الجلسة',
        icon: 'logout',
        section: 'إجراءات سريعة',
        keywords: 'خروج خروجي',
        run: async () => {
          try {
            await fetch('/api/session', { method: 'DELETE' });
          } finally {
            window.location.href = '/';
          }
        },
      },
    ];
    return [...navItems, ...actions];
  }, [onClose, router]);

  const filtered = useMemo(() => {
    const term = query.trim();
    if (!term) return items;
    return items.filter((item) => `${item.label} ${item.keywords ?? ''} ${item.section} ${item.hint ?? ''}`.includes(term));
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    setActive((current) => Math.min(current, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  if (!open) return null;

  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    acc[item.section] = [...(acc[item.section] ?? []), item];
    return acc;
  }, {});
  const flat = Object.values(grouped).flat();

  const runAt = (index: number) => {
    const item = flat[index];
    if (item) item.run();
  };

  return (
    <div className="fixed inset-0 z-[130] grid place-items-start justify-center px-3 pt-[10vh] sm:px-6" role="dialog" aria-modal="true" aria-label="لوحة الأوامر">
      <button type="button" className="absolute inset-0 bg-pine-deep/55 backdrop-blur-[3px]" onClick={onClose} aria-label="إغلاق لوحة الأوامر" />
      <div
        className="toast-in relative w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive((i) => Math.min(i + 1, flat.length - 1));
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          }
          if (event.key === 'Enter') {
            event.preventDefault();
            runAt(active);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon name="command" size={19} className="shrink-0 text-gold-text" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن قسم أو إجراء…"
            className="h-14 w-full bg-transparent text-[0.95rem] font-bold outline-none placeholder:font-normal placeholder:text-ink-soft/60"
            aria-label="بحث الأوامر"
          />
          <span className="kbd">Esc</span>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {Object.entries(grouped).map(([section, sectionItems]) => (
            <div key={section} className="mb-2">
              <p className="px-3 py-1.5 text-[0.65rem] font-extrabold uppercase tracking-wider text-ink-soft/70">{section}</p>
              <ul>
                {sectionItems.map((item) => {
                  const index = flat.indexOf(item);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(index)}
                        onClick={() => item.run()}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right transition',
                          active === index ? 'bg-pine text-ivory dark:bg-gold dark:text-pine-deep' : 'text-ink hover:bg-surface-2',
                        )}
                      >
                        <Icon name={item.icon} size={17} className="shrink-0" />
                        <span className="flex-1 text-[0.88rem] font-bold">{item.label}</span>
                        {item.hint && <span className={cn('text-[0.68rem]', active === index ? 'opacity-70' : 'text-ink-soft')}>{item.hint}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {flat.length === 0 && (
            <div className="grid place-items-center gap-2 py-12 text-center text-ink-soft">
              <Icon name="search" size={28} />
              <p className="text-sm font-bold">لا توجد نتيجة لـ «{query}»</p>
              <p className="text-xs">جرّبي كلمات مثل: حجوزات، رحلة، تقرير، إشعار.</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[0.66rem] text-ink-soft">
          <span className="flex items-center gap-2">
            <span className="kbd">↑</span>
            <span className="kbd">↓</span>
            للتنقل
          </span>
          <span className="flex items-center gap-2">
            <span className="kbd">Enter</span>
            للفتح
          </span>
        </div>
      </div>
    </div>
  );
}
