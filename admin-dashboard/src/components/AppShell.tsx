'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ShellCounts, ShellNotification } from '@/lib/dashboard-types';
import { allNavItems } from '@/lib/modules';
import { THEME_KEY } from '@/lib/theme';
import { cn, formatDateTime, initials, riyadhNow } from '@/lib/utils';
import { Icon } from '@/components/ui/Icon';
import { Sidebar } from './Sidebar';
import { CommandPalette } from './CommandPalette';

export function AppShell({
  children,
  adminEmail,
  counts,
  notifications,
}: {
  children: ReactNode;
  adminEmail: string;
  counts: ShellCounts;
  notifications: ShellNotification[];
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const [clock, setClock] = useState<ReturnType<typeof riyadhNow> | null>(null);
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('tyb-admin-sidebar') === '1');
    } catch {
      /* ignore */
    }
    setDark(document.documentElement.classList.contains('dark'));
    setClock(riyadhNow());
    const timer = window.setInterval(() => setClock(riyadhNow()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      const next = !value;
      try {
        localStorage.setItem('tyb-admin-sidebar', next ? '1' : '0');
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.style.colorScheme = next ? 'dark' : 'light';
    setDark(next);
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  };

  const current = useMemo(() => {
    const matches = allNavItems.filter((item) => (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)));
    return matches.sort((a, b) => b.href.length - a.href.length)[0];
  }, [pathname]);

  const unread = counts.notificationsUnread;

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:right-3 focus:top-3 focus:z-[140] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2 focus:font-extrabold focus:text-pine-deep"
      >
        تخطَّ إلى المحتوى
      </a>

      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        <Sidebar counts={counts} collapsed={collapsed} onToggleCollapse={toggleCollapsed} adminEmail={adminEmail} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[95] md:hidden">
          <button type="button" className="absolute inset-0 bg-pine-deep/55 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="إغلاق القائمة" />
          <div className="absolute inset-y-0 right-0 w-[86vw] max-w-sm shadow-2xl">
            <Sidebar counts={counts} collapsed={false} onNavigate={() => setMobileOpen(false)} adminEmail={adminEmail} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-2 px-3 md:px-7">
            <button type="button" onClick={() => setMobileOpen(true)} className="icon-btn md:hidden" aria-label="فتح القائمة">
              <Icon name="menu" size={20} />
            </button>

            <div className="hidden min-w-0 flex-col leading-tight sm:flex">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-ink-soft/60">لوحة مروة</p>
              <p className="truncate text-[0.95rem] font-extrabold">{current?.label ?? 'الرئيسية'}</p>
            </div>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="ms-auto flex h-10 min-w-0 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-ink-soft shadow-sm transition hover:border-gold/50 hover:text-gold-text md:w-64"
              aria-label="فتح لوحة الأوامر"
            >
              <Icon name="search" size={16} />
              <span className="hidden truncate text-[0.8rem] font-bold md:inline">ابحث أو نفّذي إجراء…</span>
              <span className="ms-auto hidden items-center gap-1 md:flex">
                <span className="kbd">Ctrl</span>
                <span className="kbd">K</span>
              </span>
            </button>

            <details className="relative hidden md:block">
              <summary className="btn btn-gold" aria-label="إجراء سريع">
                <Icon name="plus" size={16} />
                <span className="hidden lg:inline">إضافة</span>
                <Icon name="chevronDown" size={13} />
              </summary>
              <div className="absolute end-0 top-[calc(100%+8px)] w-56 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-xl">
                {[
                  { href: '/trips?new=1', label: 'رحلة جديدة', icon: 'route' as const },
                  { href: '/places?new=1', label: 'مزار جديد', icon: 'mapPin' as const },
                  { href: '/offers?new=1', label: 'عرض خصم', icon: 'percent' as const },
                  { href: '/coupons?new=1', label: 'كوبون', icon: 'tags' as const },
                  { href: '/notifications?new=1', label: 'إشعار للعملاء', icon: 'bell' as const },
                ].map((item) => (
                  <Link key={item.href} href={item.href} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.82rem] font-bold text-ink transition hover:bg-surface-2">
                    <Icon name={item.icon} size={16} className="text-gold-text" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </details>

            <details className="relative">
              <summary className="icon-btn" aria-label={`الإشعارات (${unread} غير مقروء)`}>
                <Icon name="bell" size={18} />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-rose-500 text-[0.55rem] font-extrabold text-white">{unread > 9 ? '9+' : unread}</span>}
              </summary>
              <div className="absolute end-0 top-[calc(100%+10px)] w-[min(86vw,22rem)] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-sm font-extrabold">الإشعارات</p>
                  <Link href="/notifications" className="text-[0.7rem] font-bold text-gold-text">عرض الكل</Link>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id} className="border-b border-line last:border-0">
                      <Link href="/notifications" className="block px-4 py-3 transition hover:bg-surface-2">
                        <div className="flex items-start gap-2.5">
                          <span className={cn('mt-1 size-2 shrink-0 rounded-full', item.read ? 'bg-line' : 'bg-gold')} />
                          <div className="min-w-0">
                            <p className="truncate text-[0.82rem] font-extrabold">{item.title}</p>
                            {item.body && <p className="line-clamp-2 text-[0.72rem] text-ink-soft">{item.body}</p>}
                            <p className="mt-0.5 text-[0.62rem] text-ink-soft/70">{formatDateTime(item.createdAt)}</p>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                  {notifications.length === 0 && <li className="px-4 py-8 text-center text-xs text-ink-soft">لا توجد إشعارات حديثة.</li>}
                </ul>
              </div>
            </details>

            <button type="button" onClick={toggleTheme} className="icon-btn" aria-label="تبديل الوضع الليلي" title="الوضع الفاتح / الداكن">
              <Icon name={dark ? 'sun' : 'moon'} size={18} />
            </button>

            <div className="hidden flex-col items-end leading-tight lg:flex" title={clock?.hijri || undefined}>
              <p className="tabular text-[0.86rem] font-extrabold">{clock?.time ?? '—'}</p>
              <p className="max-w-40 truncate text-[0.62rem] text-ink-soft">{clock?.date ?? 'بتوقيت المدينة'}</p>
            </div>

            <details className="relative">
              <summary className="flex items-center gap-2 rounded-xl border border-line bg-surface p-1 pe-2 shadow-sm" aria-label="حساب مروة">
                <span className="grid size-8 place-items-center rounded-lg bg-pine text-[0.75rem] font-extrabold text-gold-soft">{initials('مروة')}</span>
                <span className="hidden text-[0.78rem] font-extrabold xl:inline">مروة</span>
                <Icon name="chevronDown" size={13} className="text-ink-soft" />
              </summary>
              <div className="absolute end-0 top-[calc(100%+10px)] w-60 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-2xl">
                <div className="border-b border-line px-3 py-2.5">
                  <p className="text-[0.8rem] font-extrabold">مروة</p>
                  <p className="truncate text-[0.65rem] text-ink-soft" dir="ltr">{adminEmail || 'مسؤولة اللوحة'}</p>
                </div>
                <Link href="/settings" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.8rem] font-bold transition hover:bg-surface-2">
                  <Icon name="settings" size={16} className="text-gold-text" /> الإعدادات
                </Link>
                <Link href="/reports" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.8rem] font-bold transition hover:bg-surface-2">
                  <Icon name="chart" size={16} className="text-gold-text" /> التقارير
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch('/api/session', { method: 'DELETE' });
                    window.location.href = '/';
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[0.8rem] font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  <Icon name="logout" size={16} /> تسجيل الخروج
                </button>
              </div>
            </details>
          </div>

          {!online && (
            <div className="flex items-center justify-center gap-2 bg-amber-100 px-4 py-1.5 text-[0.72rem] font-extrabold text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
              <Icon name="wifiOff" size={14} /> لا يوجد اتصال بالإنترنت — التغييرات قد لا تُحفظ الآن.
            </div>
          )}
        </header>

        <main id="main-content" className="min-w-0 flex-1 px-3 pb-12 pt-4 md:px-7 md:pb-16 md:pt-6">
          {children}
        </main>
      </div>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
