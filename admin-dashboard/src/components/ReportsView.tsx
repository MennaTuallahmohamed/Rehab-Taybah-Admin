'use client';

import { useMemo, useState } from 'react';
import type { ReportsData } from '@/lib/dashboard-types';
import { BarList, ComboChart, Donut } from '@/components/ui/charts';
import { Icon } from '@/components/ui/Icon';
import { cn, compactSAR, downloadCsv, formatDateTime, formatInt, formatSAR, isoDate, percent } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

const STATUS_COLORS: Record<string, string> = {
  pending: '#d97706',
  confirmed: '#0f766e',
  waiting_list: '#7c3aed',
  in_progress: '#2563eb',
  completed: '#39785d',
  cancelled: '#b91c1c',
  rejected: '#64748b',
};

const METHOD_COLORS = ['#39785d', '#c5a46d', '#2563eb', '#7c3aed'];

type SortKey = 'revenue' | 'bookings' | 'occupancy' | 'rating';

export function ReportsView({ data }: { data: ReportsData }) {
  const toast = useToast();
  const [range, setRange] = useState<6 | 12>(12);
  const [sort, setSort] = useState<SortKey>('revenue');
  const [tripQuery, setTripQuery] = useState('');

  const monthly = useMemo(() => (range === 6 ? data.monthly.slice(-6) : data.monthly), [data.monthly, range]);
  const statusSlices = useMemo(
    () =>
      data.statuses
        .filter((slice) => slice.count > 0)
        .map((slice) => ({ label: slice.label, value: slice.count, color: STATUS_COLORS[slice.status] ?? '#94a3b8' })),
    [data.statuses],
  );
  const methodSlices = useMemo(
    () =>
      data.paymentMethods
        .filter((slice) => slice.count > 0)
        .map((slice, index) => ({ label: slice.label, value: slice.count, color: METHOD_COLORS[index % METHOD_COLORS.length] })),
    [data.paymentMethods],
  );

  const trips = useMemo(() => {
    const term = tripQuery.trim();
    return data.trips
      .filter((trip) => !term || trip.title.includes(term) || trip.slug.includes(term))
      .sort((a, b) => b[sort] - a[sort]);
  }, [data.trips, sort, tripQuery]);

  const bestMonth = useMemo(() => [...data.monthly].sort((a, b) => b.revenue - a.revenue)[0], [data.monthly]);
  const bestTrip = useMemo(() => [...data.trips].sort((a, b) => b.revenue - a.revenue)[0], [data.trips]);
  const topCountry = data.countries[0];
  const avgRating = data.trips.length ? data.trips.reduce((sum, trip) => sum + trip.rating, 0) / data.trips.filter((trip) => trip.rating > 0).length || 0 : 0;
  const revenueGrowth = data.growth.revenue;

  const exportMonthly = () => {
    downloadCsv(`تقرير-شهري-${isoDate(new Date())}.csv`, [
      ['الشهر', 'الحجوزات', 'الإيرادات', 'عملاء جدد'],
      ...monthly.map((point) => [point.label, point.bookings, point.revenue, point.customers]),
    ]);
    toast.success('تم تصدير التقرير الشهري.');
  };

  const exportTrips = () => {
    downloadCsv(`تقرير-الرحلات-${isoDate(new Date())}.csv`, [
      ['الرحلة', 'الحجوزات', 'الإيرادات', 'التقييم', 'الإشغال %', 'المقاعد', 'المحجوز'],
      ...trips.map((trip) => [trip.title, trip.bookings, trip.revenue, trip.rating, Math.round(trip.occupancy), trip.capacity, trip.booked]),
    ]);
    toast.success('تم تصدير تقرير الرحلات.');
  };

  return (
    <div className="space-y-5">
      <section className="hero-card relative overflow-hidden rounded-3xl p-6 text-ivory">
        <div className="pointer-events-none absolute -left-20 -top-24 size-64 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[0.72rem] font-bold text-gold-soft">
              <Icon name="chart" size={15} /> تقرير الأداء الشامل
            </p>
            <h1 className="mt-1 font-display text-3xl text-gold-soft">تحليلات ذكية لمبيعاتك</h1>
            <p className="mt-1 max-w-2xl text-[0.82rem] text-ivory/70">
              نظرة معمّقة على الإيرادات، الإشغال، سلوك العملاء، والأداء لكل رحلة — محسوبة مباشرة من بياناتك.
            </p>
            <p className="mt-2 text-[0.65rem] text-ivory/50">
              {data.dateLabel} · {data.hijriLabel} · آخر تحديث {formatDateTime(data.generatedAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <div className="flex rounded-xl border border-white/15 bg-white/5 p-1">
              {[6, 12].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRange(value as 6 | 12)}
                  className={cn('rounded-lg px-3 py-1.5 text-[0.72rem] font-bold transition', range === value ? 'bg-gold text-pine-deep' : 'text-ivory/70 hover:text-ivory')}
                >
                  {value} أشهر
                </button>
              ))}
            </div>
            <button type="button" onClick={() => window.print()} className="btn btn-gold btn-sm">
              <Icon name="print" size={14} /> طباعة
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'إيرادات العام', value: compactSAR(data.stats.totalRevenue), hint: `نمو ${revenueGrowth >= 0 ? '+' : ''}${revenueGrowth}%`, icon: 'wallet' as const, tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' },
          { label: 'حجوزات الشهر', value: formatInt(data.stats.monthBookings), hint: `نمو ${data.growth.bookings >= 0 ? '+' : ''}${data.growth.bookings}%`, icon: 'ticket' as const, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200' },
          { label: 'متوسط الحجز', value: compactSAR(data.stats.avgBooking), hint: `${formatInt(data.stats.travellers)} مسافر`, icon: 'gauge' as const, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200' },
          { label: 'نسبة الإشغال', value: `${data.stats.occupancy}%`, hint: 'لكل المقاعد', icon: 'percent' as const, tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200' },
          { label: 'مبالغ معلّقة', value: compactSAR(data.stats.unpaidAmount), hint: `${formatInt(data.stats.pendingPayments)} دفعة`, icon: 'alert' as const, tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200' },
          { label: 'متوسط التقييم', value: `${avgRating.toFixed(1)} / 5`, hint: `${formatInt(data.trips.length)} رحلة`, icon: 'star' as const, tone: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-200' },
        ].map((kpi) => (
          <div key={kpi.label} className="card card-hover flex items-center gap-3 p-4">
            <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', kpi.tone)}>
              <Icon name={kpi.icon} size={19} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[0.66rem] font-bold text-ink-soft">{kpi.label}</p>
              <p className="truncate text-[1.02rem] font-extrabold tabular-nums">{kpi.value}</p>
              <p className="truncate text-[0.6rem] text-ink-soft/70">{kpi.hint}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <section className="card p-5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-[1rem] font-extrabold"><Icon name="chart" size={17} className="text-gold-text" /> الإيرادات والحجوزات</h2>
              <p className="text-[0.7rem] text-ink-soft">آخر {range} أشهر · أعمدة الإيراد والخط للحجوزات</p>
            </div>
            <button type="button" onClick={exportMonthly} className="btn btn-soft btn-sm print:hidden">
              <Icon name="download" size={13} /> CSV
            </button>
          </div>
          <ComboChart data={monthly} height={300} />
        </section>

        <section className="card p-5">
          <h2 className="mb-3 text-[1rem] font-extrabold">ذكاء سريع</h2>
          <div className="space-y-2.5">
            {[
              { icon: 'trendingUp' as const, label: 'أفضل شهر إيرادًا', value: bestMonth ? `${bestMonth.label} · ${compactSAR(bestMonth.revenue)}` : '—', tone: 'text-emerald-600 dark:text-emerald-300' },
              { icon: 'route' as const, label: 'الرحلة الأعلى ربحًا', value: bestTrip ? `${bestTrip.title} · ${compactSAR(bestTrip.revenue)}` : '—', tone: 'text-gold-text' },
              { icon: 'globe' as const, label: 'أكثر دولة عملاءً', value: topCountry ? `${topCountry.country} · ${formatInt(topCountry.count)} حجز` : '—', tone: 'text-sky-600 dark:text-sky-300' },
              { icon: 'users' as const, label: 'تحويل الزوار', value: `${data.stats.conversion}% من إجمالي الحجوزات`, tone: 'text-violet-600 dark:text-violet-300' },
            ].map((insight) => (
              <div key={insight.label} className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-2/50 p-3">
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg bg-surface', insight.tone)}>
                  <Icon name={insight.icon} size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.64rem] font-bold text-ink-soft">{insight.label}</p>
                  <p className="truncate text-[0.78rem] font-extrabold">{insight.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-1 text-[1rem] font-extrabold">توزيع حالات الحجوزات</h2>
          <p className="mb-3 text-[0.7rem] text-ink-soft">كل الحجوزات المسجّلة</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Donut slices={statusSlices} centerLabel="حجز" centerValue={formatInt(statusSlices.reduce((sum, slice) => sum + slice.value, 0))} size={170} />
            <ul className="min-w-40 space-y-1.5 text-[0.72rem]">
              {statusSlices.map((slice) => (
                <li key={slice.label} className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: slice.color }} />
                  <span className="flex-1 text-ink-soft">{slice.label}</span>
                  <b className="tabular-nums">{formatInt(slice.value)}</b>
                </li>
              ))}
              {!statusSlices.length && <li className="text-ink-soft">لا توجد بيانات بعد.</li>}
            </ul>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-1 text-[1rem] font-extrabold">طرق الدفع</h2>
          <p className="mb-3 text-[0.7rem] text-ink-soft">عدد الحجوزات وقيمة كل طريقة</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Donut slices={methodSlices} centerLabel="حجز" centerValue={formatInt(methodSlices.reduce((sum, s) => sum + s.value, 0))} size={170} />
            <ul className="min-w-44 space-y-2 text-[0.72rem]">
              {data.paymentMethods.map((slice, index) => (
                <li key={slice.method} className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: METHOD_COLORS[index % METHOD_COLORS.length] }} />
                  <span className="flex-1 text-ink-soft">{slice.label}</span>
                  <span className="text-[0.65rem] text-ink-soft">{compactSAR(slice.amount)}</span>
                  <b className="tabular-nums">{formatInt(slice.count)}</b>
                </li>
              ))}
              {!data.paymentMethods.length && <li className="text-ink-soft">لا توجد بيانات بعد.</li>}
            </ul>
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-5">
          <div>
            <h2 className="flex items-center gap-2 text-[1rem] font-extrabold"><Icon name="route" size={17} className="text-gold-text" /> أداء الرحلات</h2>
            <p className="text-[0.7rem] text-ink-soft">مرتبة حسب {sort === 'revenue' ? 'الإيراد' : sort === 'bookings' ? 'الحجوزات' : sort === 'occupancy' ? 'الإشغال' : 'التقييم'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <label className="relative flex h-9 items-center gap-2 rounded-xl border border-line bg-surface px-2.5">
              <Icon name="search" size={13} className="text-ink-soft" />
              <input value={tripQuery} onChange={(event) => setTripQuery(event.target.value)} placeholder="ابحث عن رحلة…" className="w-36 bg-transparent text-[0.72rem] outline-none" />
            </label>
            <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="field h-9 w-auto py-0 text-[0.72rem]" aria-label="ترتيب الرحلات">
              <option value="revenue">الإيراد</option>
              <option value="bookings">الحجوزات</option>
              <option value="occupancy">الإشغال</option>
              <option value="rating">التقييم</option>
            </select>
            <button type="button" onClick={exportTrips} className="btn btn-soft btn-sm"><Icon name="download" size={13} /> CSV</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[760px]">
            <thead>
              <tr>
                <th>الرحلة</th>
                <th>الحجوزات</th>
                <th>الإيرادات</th>
                <th>التقييم</th>
                <th className="w-52">الإشغال</th>
                <th>المواعيد</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip, index) => (
                <tr key={trip.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className={cn('grid size-6 shrink-0 place-items-center rounded-lg text-[0.62rem] font-extrabold', index === 0 ? 'bg-gold text-pine-deep' : 'bg-muted text-ink-soft')}>{index + 1}</span>
                      <div className="min-w-0">
                        <p className="max-w-56 truncate font-extrabold">{trip.title}</p>
                        <p className="font-mono text-[0.6rem] text-ink-soft" dir="ltr">{trip.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="font-extrabold tabular-nums">{formatInt(trip.bookings)}</td>
                  <td className="whitespace-nowrap font-bold tabular-nums">{formatSAR(trip.revenue)}</td>
                  <td>
                    <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                      <Icon name="star" size={12} className="text-gold-text" /> {trip.rating ? trip.rating.toFixed(1) : '—'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className={cn('h-full rounded-full', trip.occupancy >= 80 ? 'bg-emerald-500' : trip.occupancy >= 45 ? 'bg-gold' : 'bg-rose-400')} style={{ width: `${Math.min(100, Math.round(trip.occupancy))}%` }} />
                      </div>
                      <span className="w-10 text-[0.68rem] font-bold tabular-nums">{Math.round(trip.occupancy)}%</span>
                    </div>
                    <p className="mt-0.5 text-[0.6rem] text-ink-soft">{formatInt(trip.booked)} / {formatInt(trip.capacity)} مقعد</p>
                  </td>
                  <td className="text-[0.72rem] text-ink-soft">{formatInt(trip.schedules)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!trips.length && <p className="p-8 text-center text-sm text-ink-soft">لا توجد رحلات مطابقة.</p>}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-1 flex items-center gap-2 text-[1rem] font-extrabold"><Icon name="globe" size={17} className="text-gold-text" /> العملاء حسب الدولة</h2>
          <p className="mb-4 text-[0.7rem] text-ink-soft">أين يتواجد عملاؤك؟</p>
          {data.countries.length ? (
            <BarList items={data.countries.map((c) => ({ label: c.country, value: c.count, hint: `${formatInt(c.count)} · ${percent(c.count, data.countries.reduce((sum, x) => sum + x.count, 0))}%` }))} />
          ) : (
            <p className="py-8 text-center text-sm text-ink-soft">لا توجد بيانات دول بعد.</p>
          )}
        </section>

        <section className="card p-5">
          <h2 className="mb-1 flex items-center gap-2 text-[1rem] font-extrabold"><Icon name="clock" size={17} className="text-gold-text" /> سجل النشاط</h2>
          <p className="mb-4 text-[0.7rem] text-ink-soft">آخر الأحداث في النظام</p>
          {data.activity.length ? (
            <ul className="space-y-3">
              {data.activity.slice(0, 8).map((item) => (
                <li key={item.id} className="flex gap-2.5">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-muted text-ink-soft">
                    <Icon name={item.kind === 'booking' ? 'ticket' : item.kind === 'payment' ? 'wallet' : item.kind === 'customer' ? 'users' : item.kind === 'review' ? 'star' : 'sparkles'} size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.76rem] font-bold">{item.title}</p>
                    <p className="truncate text-[0.64rem] text-ink-soft">{item.detail}</p>
                  </div>
                  <span className="shrink-0 text-[0.6rem] text-ink-soft/70">{formatDateTime(item.at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-ink-soft">لا يوجد نشاط بعد.</p>
          )}
        </section>
      </div>
    </div>
  );
}
