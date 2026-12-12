'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { navGroups } from '@/lib/modules';
import type { ShellCounts } from '@/lib/dashboard-types';
import { cn, initials } from '@/lib/utils';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';

export function Sidebar({
  counts,
  collapsed,
  onToggleCollapse,
  onNavigate,
  adminEmail,
}: {
  counts: ShellCounts;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const toast = useToast();

  const groups = useMemo(() => {
    const term = query.trim();
    if (!term) return navGroups;
    return navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.label.includes(term) || item.href.includes(term)),
      }))
      .filter((group) => group.items.length > 0);
  }, [query]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const logout = async () => {
    try {
      const res = await fetch('/api/session', { method: 'DELETE' });
      if (!res.ok) throw new Error();
      window.location.href = '/';
    } catch {
      toast.error('تعذر تسجيل الخروج، حاولي مرة أخرى.');
    }
  };

  return (
    <aside className={cn('side-shell flex h-full min-h-0 shrink-0 flex-col transition-[width] duration-300', collapsed ? 'w-full md:w-[86px]' : 'w-full md:w-[18rem]')}>
      <div className={cn('flex items-center gap-3 px-4 pb-4 pt-5', collapsed && 'md:justify-center md:px-2')}>
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold-soft shadow-[inset_0_1px_0_rgb(255_255_255/.08)]">
          <svg width="26" height="26" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="20" fill="none" stroke="#C5A46D" strokeWidth="1.4" opacity=".75" />
            <path
              d="M12 32h20M14 32V24c0-5 4-7 8-10 4 3 8 5 8 10v8M22 14V9M8 32V17m28 15V17"
              fill="none"
              stroke="#F6E7C1"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </span>
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-xl text-gold-soft">مزارات المدينة</p>
            <p className="text-[0.72rem] text-ivory/60">لوحة تحكم مروة</p>
          </div>
        )}
        {onToggleCollapse && (
          <button type="button" onClick={onToggleCollapse} className="icon-btn icon-btn-dark ms-auto hidden md:grid" aria-label={collapsed ? 'توسيع القائمة' : 'تصغير القائمة'} title={collapsed ? 'توسيع' : 'تصغير'}>
            <Icon name={collapsed ? 'chevronLeft' : 'chevronRight'} size={17} />
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="px-4 pb-3">
          <label className="relative block">
            <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ivory/45">
              <Icon name="search" size={16} />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث في الأقسام…"
              className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pe-3 ps-9 text-[0.82rem] text-ivory placeholder:text-ivory/35 focus:border-gold/50 focus:outline-none"
              aria-label="بحث في أقسام اللوحة"
            />
          </label>
        </div>
      )}

      <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="أقسام لوحة التحكم">
        {groups.map((group) => (
          <div key={group.label}>
            {!collapsed && <p className="mb-1.5 px-2 text-[0.64rem] font-extrabold uppercase tracking-[0.14em] text-ivory/35">{group.label}</p>}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                const badgeCount = item.badge ? counts[item.badge] : 0;
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn('nav-link', active && 'nav-link-active', collapsed && 'md:justify-center md:px-0')}
                    >
                      <Icon name={item.icon} size={18} className="shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                      {!!badgeCount && (
                        <span
                          className={cn(
                            'grid min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.62rem] font-extrabold leading-5 text-pine-deep',
                            collapsed ? 'absolute -top-1 -left-1 hidden md:grid' : 'ms-auto',
                          )}
                        >
                          {badgeCount > 99 ? '99+' : badgeCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {groups.length === 0 && !collapsed && <p className="px-3 py-6 text-center text-xs text-ivory/40">لا يوجد قسم بهذا الاسم.</p>}
      </nav>

      {!collapsed && (
        <div className="mx-3 mb-3 rounded-2xl border border-gold/20 bg-gradient-to-br from-white/10 to-transparent p-3.5">
          <div className="flex items-center gap-2 text-gold-soft">
            <Icon name="sparkles" size={16} />
            <p className="text-[0.76rem] font-extrabold">ملخص مروة</p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-center">
            <Link href="/bookings?status=pending" onClick={onNavigate} className="rounded-xl bg-white/5 p-2 transition hover:bg-white/10">
              <p className="text-lg font-extrabold tabular-nums">{counts.bookingsPending}</p>
              <p className="text-[0.62rem] text-ivory/55">طلب جديد</p>
            </Link>
            <Link href="/trip-media" onClick={onNavigate} className="rounded-xl bg-white/5 p-2 transition hover:bg-white/10">
              <p className="text-lg font-extrabold tabular-nums">{counts.reviewsPending}</p>
              <p className="text-[0.62rem] text-ivory/55">تقييم للمراجعة</p>
            </Link>
          </div>
        </div>
      )}

      <div className={cn('border-t border-white/10 p-3', collapsed && 'md:px-2')}>
        <div className={cn('flex items-center gap-2.5 rounded-xl p-2', collapsed && 'md:justify-center')}>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold text-sm font-extrabold text-pine-deep" title={adminEmail || 'مروة'}>
            {initials('مروة')}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[0.82rem] font-extrabold">مروة</p>
              <p className="truncate text-[0.62rem] text-ivory/45" dir="ltr">
                {adminEmail || 'مسؤولة اللوحة'}
              </p>
            </div>
          )}
          <button type="button" onClick={logout} className="icon-btn icon-btn-dark" aria-label="تسجيل الخروج" title="تسجيل الخروج">
            <Icon name="logout" size={16} />
          </button>
        </div>
        {!collapsed && <p className="mt-1 px-2 text-center text-[0.58rem] text-ivory/25">إصدار 2.0 · تصميم رحاب طيبة</p>}
      </div>
    </aside>
  );
}
