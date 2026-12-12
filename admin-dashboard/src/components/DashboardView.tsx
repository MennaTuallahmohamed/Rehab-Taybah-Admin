'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { bookingStatusLabel } from '@taybah/shared';
import type { AdminTask, DashboardData, UpcomingDeparture } from '@/lib/dashboard-types';
import { cn, compactSAR, formatDateTime, formatInt, initials, percent, relativeTime, riyadhNow, statusTone, toDate } from '@/lib/utils';
import { Icon, type IconName } from '@/components/ui/Icon';
import { AreaChart, BarList, Donut, ProgressRing, Sparkline } from '@/components/ui/charts';

const STATUS_COLORS: Record<string, string> = {
  pending: '#d9a441',
  confirmed: '#2f6a50',
  waiting_list: '#5b6f9c',
  in_progress: '#2f7c8a',
  completed: '#8a9a91',
  cancelled: '#b4553a',
  rejected: '#b4553a',
};

const TASK_TONES: Record<AdminTask['tone'], { wrap: string; icon: string; iconName: IconName }> = {
  danger: {
    wrap: 'border-rose-200 bg-rose-50/80 text-rose-950 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-100',
    icon: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200',
    iconName: 'alert',
  },
  warn: {
    wrap: 'border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-100',
    icon: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200',
    iconName: 'clock',
  },
  info: {
    wrap: 'border-sky-200 bg-sky-50/80 text-sky-950 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-100',
    icon: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200',
    iconName: 'sparkles',
  },
  success: {
    wrap: 'border-emerald-200 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-100',
    icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
    iconName: 'badgeCheck',
  },
};

function Clock() {
  const [now, setNow] = useState<ReturnType<typeof riyadhNow> | null>(null);
  useEffect(() => {
    setNow(riyadhNow());
    const timer = window.setInterval(() => setNow(riyadhNow()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div>
      <p className="tabular text-3xl font-extrabold text-ivory">{now?.time ?? '—:—'}</p>
      <p className="mt-0.5 max-w-56 truncate text-[0.7rem] text-ivory/60">{now?.date ?? 'بتوقيت المدينة المنورة'}</p>
      {now?.hijri && <p className="text-[0.66rem] text-gold-soft/70">{now.hijri} هـ</p>}
    </div>
  );
}

function Countdown({ date, time, compact = false }: { date: string; time?: string; compact?: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const target = new Date(`${date}T${time || '00:00'}:00+03:00`).getTime();
    if (Number.isNaN(target)) return;
    const tick = () => setLeft(target - Date.now());
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, [date, time]);

  if (left === null) return <span>—</span>;
  if (left <= 0) return <span>انطلقت</span>;
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  if (compact) {
    if (days > 0) return <span>بعد {days} يوم</span>;
    if (hours > 0) return <span>بعد {hours} ساعة</span>;
    return <span>بعد {minutes} دقيقة</span>;
  }
  return (
    <span className="tabular">
      {days > 0 ? `${days} يوم` : `${hours} س ${minutes} د`}
    </span>
  );
}

function KpiCard({
  label,
  value,
  icon,
  href,
  delta,
  spark,
  hint,
  tone = 'pine',
}: {
  label: string;
  value: string;
  icon: IconName;
  href?: string;
  delta?: number;
  spark?: number[];
  hint?: string;
  tone?: 'pine' | 'gold' | 'sky' | 'rose' | 'emerald';
}) {
  const tones: Record<string, string> = {
    pine: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200',
    gold: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200',
    sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200',
    emerald: 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200',
  };
  const body = (
    <div className="relative flex h-full flex-col gap-2 overflow-hidden rounded-3xl border border-line bg-surface p-4 shadow-[var(--card-shadow)] transition duration-300 hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-[var(--lift-shadow)]">
      <div className="flex items-start justify-between gap-2">
        <span className={cn('grid size-9 place-items-center rounded-xl', tones[tone])}>
          <Icon name={icon} size={18} />
        </span>
        {typeof delta === 'number' && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[0.66rem] font-extrabold',
              delta > 0
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200'
                : delta < 0
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200'
                  : 'bg-muted text-ink-soft',
            )}
          >
            <Icon name={delta < 0 ? 'trendingDown' : 'trendingUp'} size={11} />
            {delta > 0 ? '+' : ''}
            {formatInt(delta)}%
          </span>
        )}
      </div>
      <div className="mt-0.5">
        <p className="truncate text-[0.76rem] font-bold text-ink-soft">{label}</p>
        <p className="stat-value mt-0.5 whitespace-nowrap text-[1.45rem] font-extrabold leading-tight tabular-nums">{value}</p>
      </div>
      <div className="mt-auto flex items-end justify-between gap-2">
        <p className="truncate text-[0.64rem] text-ink-soft/75">{hint ?? (href ? 'عرض التفاصيل ←' : '')}</p>
        {spark && spark.length > 1 && <Sparkline values={spark} className="h-7 w-20 shrink-0 opacity-80" />}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block h-full rounded-3xl" aria-label={label}>
      {body}
    </Link>
  ) : (
    body
  );
}

function DepartureRow({ item }: { item: UpcomingDeparture }) {
  const d = toDate(item.date);
  const day = d ? new Intl.DateTimeFormat('ar-SA-u-nu-latn', { day: 'numeric' }).format(d) : '—';
  const month = d ? new Intl.DateTimeFormat('ar-SA-u-nu-latn', { month: 'short' }).format(d) : '';
  const pct = percent(item.booked, item.capacity);
  const soldOut = item.seatsLeft <= 0;
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/60 p-3">
      <div className="grid w-12 shrink-0 place-items-center rounded-xl bg-pine py-1.5 text-ivory dark:bg-pine-deep">
        <span className="text-lg font-extrabold leading-none tabular-nums">{day}</span>
        <span className="text-[0.58rem] text-gold-soft">{month}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[0.84rem] font-extrabold">{item.title}</p>
          <span className={cn('pill', soldOut ? 'bg-stone-200 text-stone-700 dark:bg-stone-500/20 dark:text-stone-200' : item.seatsLeft <= 3 ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200' : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200')}>
            {soldOut ? 'مكتملة' : `${item.seatsLeft} مقعد`}
          </span>
        </div>
        <p className="mt-0.5 text-[0.68rem] text-ink-soft">
          {item.departureTime || '—'} · <Countdown date={item.date} time={item.departureTime} compact />
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-l from-[#39785d] to-[#c5a46d]" style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
          <span className="text-[0.6rem] tabular-nums text-ink-soft">{pct}%</span>
        </div>
      </div>
    </li>
  );
}

export function DashboardView({ data }: { data: DashboardData }) {
  const { stats, growth, monthly, statuses, upcoming, topTrips, activity, latestBookings, countries, tasks } = data;
  const [range, setRange] = useState<6 | 12>(6);
  const [metric, setMetric] = useState<'revenue' | 'bookings'>('revenue');

  const series = useMemo(() => monthly.slice(-range), [monthly, range]);
  const values = useMemo(() => series.map((m) => (metric === 'revenue' ? m.revenue : m.bookings)), [series, metric]);
  const total = values.reduce((sum, v) => sum + v, 0);
  const average = values.length ? total / values.length : 0;
  const peak = series.reduce((best, m) => ((metric === 'revenue' ? m.revenue : m.bookings) > (metric === 'revenue' ? best.revenue : best.bookings) ? m : best), series[0]);
  const donutTotal = statuses.reduce((sum, s) => sum + s.count, 0);
  const next = upcoming[0];

  const kpis = [
    { label: 'حجوزات اليوم', value: formatInt(stats.todayBookings), icon: 'ticket' as const, href: '/bookings', spark: monthly.slice(-6).map((m) => m.bookings), tone: 'emerald' as const, hint: 'متابعة الحجوزات' },
    { label: 'طلبات جديدة', value: formatInt(stats.newRequests), icon: 'inbox' as const, href: '/bookings?status=pending', tone: 'gold' as const, hint: stats.newRequests ? 'بحاجة لمراجعتك' : 'لا يوجد جديد' },
    { label: 'إيرادات الشهر', value: compactSAR(stats.monthRevenue), icon: 'wallet' as const, href: '/reports', delta: growth.revenue, spark: monthly.slice(-6).map((m) => m.revenue), tone: 'pine' as const, hint: 'صافي الحجوزات المؤكدة' },
    { label: 'حجوزات الشهر', value: formatInt(stats.monthBookings), icon: 'chart' as const, href: '/reports', delta: growth.bookings, spark: monthly.slice(-6).map((m) => m.bookings), tone: 'sky' as const, hint: 'مقارنة بالشهر الماضي' },
    { label: 'إجمالي العملاء', value: formatInt(stats.customers), icon: 'users' as const, href: '/customers', delta: growth.customers, tone: 'emerald' as const, hint: 'مسجلون في المنصة' },
    { label: 'الرحلات القادمة', value: formatInt(stats.upcomingTrips), icon: 'calendar' as const, href: '/calendar', tone: 'gold' as const, hint: 'مواعيد قادمة' },
    { label: 'متوسط قيمة الحجز', value: compactSAR(stats.avgBooking), icon: 'receipt' as const, href: '/reports', tone: 'pine' as const, hint: `${formatInt(stats.travellers)} مسافر` },
    { label: 'نسبة التأكيد', value: `${formatInt(stats.conversion)}%`, icon: 'badgeCheck' as const, href: '/bookings?status=confirmed', tone: 'sky' as const, hint: 'من إجمالي الحجوزات' },
  ];

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="hero page-enter p-5 md:p-8">
        <img src="/madinah/12.webp" alt="" className="absolute inset-y-0 left-0 hidden h-full w-[38%] object-cover opacity-30 md:block" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[50%] bg-gradient-to-r from-transparent to-pine md:block" />
        <div className="relative z-10 grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-white/5 px-3 py-1 text-[0.68rem] font-bold text-gold-soft backdrop-blur">
                <Icon name="calendar" size={12} /> {data.dateLabel}
              </span>
              {data.hijriLabel && <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[0.64rem] text-ivory/65">{data.hijriLabel} هـ</span>}
            </div>
            <h1 className="mt-3 font-display text-4xl leading-tight text-ivory md:text-[2.9rem]">
              أهلًا مروة، <span className="gold-gradient-text">يومك أجمل</span>
            </h1>
            <p className="mt-2 max-w-xl text-[0.9rem] leading-relaxed text-ivory/70">
              {stats.newRequests > 0 ? `عندك ${formatInt(stats.newRequests)} طلبات حجز بانتظار المراجعة، و${formatInt(stats.upcomingTrips)} رحلة قادمة.` : 'لا توجد طلبات معلقة الآن — وقت رائع لتجهيز رحلة جديدة.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {[
                { label: 'طلبات معلقة', value: formatInt(stats.newRequests) },
                { label: 'حجوزات اليوم', value: formatInt(stats.todayBookings) },
                { label: 'إيراد الشهر', value: compactSAR(stats.monthRevenue) },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur">
                  <p className="text-[0.6rem] text-ivory/55">{item.label}</p>
                  <p className="text-[0.9rem] font-extrabold text-gold-soft tabular-nums">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/bookings?status=pending" className="btn btn-gold">
                <Icon name="ticket" size={16} /> مراجعة الطلبات
              </Link>
              <Link href="/trips?new=1" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 text-[0.86rem] font-extrabold text-ivory backdrop-blur transition hover:bg-white/10">
                <Icon name="plus" size={16} /> إضافة رحلة
              </Link>
              <Link href="/reports" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-[0.82rem] font-bold text-ivory/70 transition hover:text-gold-soft">
                التقرير الكامل <Icon name="arrowLeft" size={14} />
              </Link>
            </div>
          </div>

          <div className="relative rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-ivory/50">
                  <span className="pulse-soft size-1.5 rounded-full bg-emerald-300" /> نبض اليوم
                </p>
                <div className="mt-1.5">
                  <Clock />
                </div>
              </div>
              <ProgressRing value={stats.occupancy} size={82} thickness={8} label={`${formatInt(stats.occupancy)}%`} caption="إشغال 30 يوم" />
            </div>

            <div className="my-4 h-px bg-white/10" />

            <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-ivory/45">الرحلة القادمة</p>
            {next ? (
              <div className="mt-1.5">
                <p className="truncate text-[0.95rem] font-extrabold text-ivory">{next.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[0.7rem] text-ivory/65">
                  <span className="flex items-center gap-1">
                    <Icon name="clock" size={12} /> {next.departureTime || '—'}
                  </span>
                  <span>·</span>
                  <span className="text-gold-soft">
                    <Countdown date={next.date} time={next.departureTime} />
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className={cn('pill', next.seatsLeft <= 0 ? 'bg-white/10 text-ivory/60' : next.seatsLeft <= 3 ? 'bg-amber-300/20 text-amber-100' : 'bg-emerald-300/15 text-emerald-100')}>
                    {next.seatsLeft <= 0 ? 'مكتملة' : `${formatInt(next.seatsLeft)} مقعد متبقٍ`}
                  </span>
                  <Link href="/calendar" className="ms-auto inline-flex items-center gap-1 text-[0.7rem] font-bold text-gold-soft hover:underline">
                    التقويم <Icon name="arrowLeft" size={12} />
                  </Link>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[0.8rem] text-ivory/60">لا توجد رحلات قادمة — أضيفي موعدًا جديدًا.</p>
            )}
          </div>
        </div>
      </section>

      {/* KPI grid */}
      <section aria-label="مؤشرات سريعة" className="stagger grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </section>

      {/* Charts + tasks */}
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="card p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">أداء المنصة</h2>
              <p className="text-[0.76rem] text-ink-soft">تابعي الإيرادات والحجوزات شهرًا بشهر.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-xl border border-line bg-surface-2 p-0.5">
                {([6, 12] as const).map((value) => (
                  <button key={value} type="button" onClick={() => setRange(value)} className={cn('rounded-lg px-2.5 py-1 text-[0.7rem] font-extrabold transition', range === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft')}>
                    {value} شهر
                  </button>
                ))}
              </div>
              <div className="flex rounded-xl border border-line bg-surface-2 p-0.5">
                <button type="button" onClick={() => setMetric('revenue')} className={cn('rounded-lg px-2.5 py-1 text-[0.7rem] font-extrabold transition', metric === 'revenue' ? 'bg-gold text-pine-deep shadow-sm' : 'text-ink-soft')}>
                  الإيرادات
                </button>
                <button type="button" onClick={() => setMetric('bookings')} className={cn('rounded-lg px-2.5 py-1 text-[0.7rem] font-extrabold transition', metric === 'bookings' ? 'bg-pine text-gold-soft shadow-sm dark:bg-gold dark:text-pine-deep' : 'text-ink-soft')}>
                  الحجوزات
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-surface-2 p-2.5">
              <p className="text-[0.62rem] text-ink-soft">{metric === 'revenue' ? 'إجمالي الفترة' : 'حجوزات الفترة'}</p>
              <p className="text-[0.95rem] font-extrabold tabular-nums">{metric === 'revenue' ? compactSAR(total) : formatInt(total)}</p>
            </div>
            <div className="rounded-xl bg-surface-2 p-2.5">
              <p className="text-[0.62rem] text-ink-soft">المتوسط الشهري</p>
              <p className="text-[0.95rem] font-extrabold tabular-nums">{metric === 'revenue' ? compactSAR(average) : formatInt(Math.round(average))}</p>
            </div>
            <div className="rounded-xl bg-surface-2 p-2.5">
              <p className="text-[0.62rem] text-ink-soft">أفضل شهر</p>
              <p className="truncate text-[0.95rem] font-extrabold">{peak?.label ?? '—'}</p>
            </div>
          </div>

          <div className="mt-2">
            <AreaChart
              labels={series.map((m) => m.label)}
              values={values}
              format={metric === 'revenue' ? compactSAR : formatInt}
              tone={metric === 'revenue' ? '#b08a45' : '#39785d'}
              height={244}
            />
          </div>
        </section>

        <section className="card flex flex-col p-5 md:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">مهام تحتاجك</h2>
              <p className="text-[0.72rem] text-ink-soft">خطوات صغيرة تصنع فرقًا كبيرًا.</p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-gold/15 text-gold-text">
              <Icon name="zap" size={18} />
            </span>
          </div>
          <ul className="flex flex-1 flex-col gap-2.5">
            {tasks.map((task) => {
              const tone = TASK_TONES[task.tone];
              return (
                <li key={task.id}>
                  <Link href={task.href} className={cn('group flex items-start gap-3 rounded-2xl border p-3 transition hover:-translate-y-0.5', tone.wrap)}>
                    <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', tone.icon)}>
                      <Icon name={tone.iconName} size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[0.82rem] font-extrabold">{task.title}</p>
                        {typeof task.count === 'number' && <span className="pill bg-black/5 dark:bg-white/10">{formatInt(task.count)}</span>}
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[0.68rem] opacity-75">{task.detail}</p>
                    </div>
                    <Icon name="arrowLeft" size={14} className="mt-1 shrink-0 opacity-40 transition group-hover:opacity-100" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/bookings" className="btn btn-soft mt-3 w-full">فتح مركز الحجوزات</Link>
        </section>
      </div>

      {/* Status + upcoming */}
      <div className="grid gap-5 xl:grid-cols-[1fr_1.5fr]">
        <section className="card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">حجوزات حسب الحالة</h2>
              <p className="text-[0.72rem] text-ink-soft">توزيع كل الحجوزات المسجلة.</p>
            </div>
            <Link href="/bookings" className="text-[0.72rem] font-bold text-gold-text">عرض الكل</Link>
          </div>
          {donutTotal > 0 ? (
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <Donut
                slices={statuses.map((s) => ({ label: s.label, value: s.count, color: STATUS_COLORS[s.status] ?? '#8a9a91' }))}
                centerLabel="إجمالي الحجوزات"
                centerValue={formatInt(donutTotal)}
                size={172}
                thickness={17}
              />
              <ul className="w-full flex-1 space-y-2.5">
                {statuses.map((s) => (
                  <li key={s.status} className="flex items-center gap-2 text-[0.78rem]">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: STATUS_COLORS[s.status] ?? '#8a9a91' }} />
                    <span className="flex-1 truncate font-bold">{s.label}</span>
                    <span className="tabular-nums text-ink-soft">{formatInt(s.count)}</span>
                    <span className="w-9 text-left text-[0.68rem] tabular-nums text-ink-soft/70">{percent(s.count, donutTotal)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="grid place-items-center gap-2 py-10 text-center text-ink-soft">
              <Icon name="inbox" size={30} />
              <p className="text-sm font-bold">لا توجد حجوزات بعد.</p>
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-surface-2 p-2.5 text-center">
              <p className="text-[0.62rem] text-ink-soft">مبالغ غير محصّلة</p>
              <p className="text-[0.85rem] font-extrabold text-rose-600 dark:text-rose-300">{compactSAR(stats.unpaidAmount)}</p>
            </div>
            <div className="rounded-xl bg-surface-2 p-2.5 text-center">
              <p className="text-[0.62rem] text-ink-soft">متوسط الحجز</p>
              <p className="text-[0.85rem] font-extrabold">{compactSAR(stats.avgBooking)}</p>
            </div>
          </div>
        </section>

        <section className="card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">الرحلات القادمة</h2>
              <p className="text-[0.72rem] text-ink-soft">أقرب المواعيد والمقاعد المتبقية.</p>
            </div>
            <Link href="/calendar" className="btn btn-soft btn-sm">
              التقويم <Icon name="arrowLeft" size={13} />
            </Link>
          </div>
          {upcoming.length > 0 ? (
            <ul className="space-y-2.5">
              {upcoming.slice(0, 4).map((item) => (
                <DepartureRow key={item.key} item={item} />
              ))}
            </ul>
          ) : (
            <div className="grid place-items-center gap-2 py-10 text-center text-ink-soft">
              <Icon name="calendar" size={30} />
              <p className="text-sm font-bold">لا توجد مواعيد قادمة.</p>
              <Link href="/trips?new=1" className="text-[0.75rem] font-bold text-gold-text">إضافة رحلة جديدة ←</Link>
            </div>
          )}
          {upcoming.length > 4 && (
            <Link href="/calendar" className="mt-3 flex items-center justify-center gap-1 text-[0.72rem] font-bold text-gold-text">
              كل المواعيد ({formatInt(stats.upcomingTrips)}) <Icon name="chevronLeft" size={13} />
            </Link>
          )}
        </section>
      </div>

      {/* Top trips + latest bookings */}
      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">أفضل الرحلات أداءً</h2>
              <p className="text-[0.72rem] text-ink-soft">حسب عدد الحجوزات والإيرادات.</p>
            </div>
            <Link href="/trips" className="text-[0.72rem] font-bold text-gold-text">إدارة الرحلات</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[520px]">
              <thead>
                <tr>
                  <th>الرحلة</th>
                  <th>الحجوزات</th>
                  <th>الإيرادات</th>
                  <th>الإشغال</th>
                </tr>
              </thead>
              <tbody>
                {topTrips.map((trip, index) => (
                  <tr key={trip.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'grid size-7 shrink-0 place-items-center rounded-lg text-[0.7rem] font-extrabold',
                            index === 0 ? 'bg-gold text-pine-deep' : index === 1 ? 'bg-stone-200 text-stone-700 dark:bg-white/10 dark:text-ivory' : index === 2 ? 'bg-amber-200/70 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200' : 'bg-muted text-ink-soft',
                          )}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-44 truncate font-extrabold">{trip.title}</p>
                          <p className="flex items-center gap-1 text-[0.66rem] text-ink-soft">
                            <Icon name="star" size={10} className="text-gold-text" /> {trip.rating.toFixed(1)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="tabular-nums">{formatInt(trip.bookings)}</td>
                    <td className="whitespace-nowrap tabular-nums">{compactSAR(trip.revenue)}</td>
                    <td>
                      <div className="flex min-w-24 items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-gradient-to-l from-[#39785d] to-[#c5a46d]" style={{ width: `${Math.min(100, trip.occupancy)}%` }} />
                        </div>
                        <span className="text-[0.66rem] tabular-nums text-ink-soft">{trip.occupancy}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {topTrips.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-ink-soft">لا توجد رحلات بعد.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">أحدث الحجوزات</h2>
              <p className="text-[0.72rem] text-ink-soft">آخر ما وصل إلى اللوحة.</p>
            </div>
            <Link href="/bookings" className="text-[0.72rem] font-bold text-gold-text">الكل</Link>
          </div>
          <ul className="space-y-1">
            {latestBookings.map((booking) => (
              <li key={booking.id}>
                <Link href={`/bookings?q=${encodeURIComponent(booking.code)}`} className="flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-surface-2">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pine text-[0.72rem] font-extrabold text-gold-soft">{initials(booking.customerName)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8rem] font-extrabold">{booking.customerName}</p>
                    <p className="truncate text-[0.64rem] text-ink-soft">{booking.tripTitle} · {formatDateTime(booking.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={cn('pill', statusTone(booking.status))}>{bookingStatusLabel[booking.status as keyof typeof bookingStatusLabel] ?? booking.status}</span>
                    <span className="text-[0.66rem] tabular-nums text-ink-soft">{compactSAR(booking.total)}</span>
                  </div>
                </Link>
              </li>
            ))}
            {latestBookings.length === 0 && <li className="py-8 text-center text-sm text-ink-soft">لا توجد حجوزات بعد.</li>}
          </ul>
        </section>
      </div>

      {/* Activity + countries + quick actions */}
      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr_1fr]">
        <section className="card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">آخر النشاطات</h2>
            <span className="flex items-center gap-1 text-[0.66rem] text-ink-soft">
              <span className="pulse-soft size-1.5 rounded-full bg-emerald-500" /> مباشر
            </span>
          </div>
          <ul className="relative space-y-3 before:absolute before:bottom-2 before:right-[15px] before:top-2 before:w-px before:bg-line">
            {activity.slice(0, 6).map((item) => {
              const icon: IconName = item.kind === 'booking' ? 'ticket' : item.kind === 'payment' ? 'wallet' : item.kind === 'customer' ? 'users' : item.kind === 'review' ? 'star' : 'sparkles';
              return (
                <li key={item.id} className="relative flex gap-3">
                  <span className="z-[1] grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-gold-text">
                    <Icon name={icon} size={14} />
                  </span>
                  <div className="min-w-0 flex-1 pb-1">
                    <p className="text-[0.78rem] font-extrabold">{item.title}</p>
                    <p className="truncate text-[0.68rem] text-ink-soft">{item.detail}</p>
                    <p className="text-[0.6rem] text-ink-soft/70">{formatDateTime(item.at)} · {relativeTime(item.at)}</p>
                  </div>
                </li>
              );
            })}
            {activity.length === 0 && <li className="py-8 text-center text-sm text-ink-soft">لا يوجد نشاط بعد.</li>}
          </ul>
        </section>

        <section className="card p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">من أين يأتي الزوار؟</h2>
            <span className="grid size-8 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200">
              <Icon name="globe" size={16} />
            </span>
          </div>
          <BarList items={countries.map((c) => ({ label: c.country, value: c.count, hint: `${formatInt(c.count)} حجز` }))} />
        </section>

        <section className="card p-5 md:p-6">
          <h2 className="mb-4 text-lg font-extrabold">إجراءات سريعة</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { href: '/trips?new=1', label: 'رحلة جديدة', icon: 'route' as const, desc: 'أسعار ومواعيد' },
              { href: '/places?new=1', label: 'مزار جديد', icon: 'mapPin' as const, desc: 'أضيفي للدليل' },
              { href: '/offers?new=1', label: 'عرض خصم', icon: 'percent' as const, desc: 'نشّطي الحجوزات' },
              { href: '/notifications?new=1', label: 'إشعار', icon: 'bell' as const, desc: 'رسالة للعملاء' },
              { href: '/trip-media', label: 'الاستوديو', icon: 'camera' as const, desc: 'صور وتقييمات' },
              { href: '/reports', label: 'التقارير', icon: 'chart' as const, desc: 'تحليل كامل' },
            ].map((action) => (
              <Link key={action.href} href={action.href} className="group rounded-2xl border border-line bg-surface-2/60 p-3 transition hover:-translate-y-0.5 hover:border-gold/50 hover:bg-surface-2">
                <span className="grid size-8 place-items-center rounded-lg bg-gold/15 text-gold-text transition group-hover:bg-gold group-hover:text-pine-deep">
                  <Icon name={action.icon} size={16} />
                </span>
                <p className="mt-2 text-[0.78rem] font-extrabold">{action.label}</p>
                <p className="text-[0.62rem] text-ink-soft">{action.desc}</p>
              </Link>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-dashed border-gold/40 bg-gold/5 p-3 text-center">
            <p className="text-[0.68rem] font-bold text-gold-text">نصيحة: استخدمي Ctrl + K للوصول السريع لأي قسم.</p>
          </div>
        </section>
      </div>

      <p className="text-center text-[0.62rem] text-ink-soft/60">آخر تحديث للبيانات: {formatDateTime(data.generatedAt)} — مباشرة من Firebase</p>
    </div>
  );
}
