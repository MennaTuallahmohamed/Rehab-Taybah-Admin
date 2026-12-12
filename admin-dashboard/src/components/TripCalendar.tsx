'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { seatsLeft, type Trip, type TripSchedule } from '@taybah/shared';
import { Icon } from '@/components/ui/Icon';
import { cn, compactSAR, formatDay, formatInt, formatSAR, percent } from '@/lib/utils';

interface DayTrip {
  trip: Trip;
  schedule: TripSchedule;
}

const WEEKDAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const ART_TONE: Record<string, string> = {
  mosque: 'from-[#0d3b2e] to-[#1d6b52]',
  mountain: 'from-[#4a3b2a] to-[#8a6a3f]',
  qibla: 'from-[#123c4a] to-[#1b6273]',
  arches: 'from-[#3d2f1d] to-[#7a5c33]',
  museum: 'from-[#2b2b3a] to-[#565676]',
  palms: 'from-[#1e4429] to-[#3f7a4a]',
};

const pad = (n: number) => String(n).padStart(2, '0');
const localIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

function occupancyTone(booked: number, capacity: number) {
  const ratio = percent(booked, capacity);
  if (ratio >= 100) return { bar: 'bg-rose-500', dot: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-300', label: 'مكتمل' };
  if (ratio >= 80) return { bar: 'bg-amber-500', dot: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-300', label: 'شبه مكتمل' };
  if (ratio >= 45) return { bar: 'bg-gold', dot: 'bg-gold', text: 'text-gold-text', label: 'جيد' };
  return { bar: 'bg-emerald-500', dot: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-300', label: 'متاح' };
}

export function TripCalendar({ trips, year, month }: { trips: Trip[]; year: number; month: number }) {
  const today = localIso(new Date());
  const [cursor, setCursor] = useState({ year, month });
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const monthPrefix = `${cursor.year}-${pad(cursor.month + 1)}`;

  const visibleTrips = useMemo(() => {
    const term = query.trim();
    if (!term) return trips;
    return trips.filter((trip) => trip.title.includes(term) || trip.slug.includes(term));
  }, [trips, query]);

  const allSchedules: DayTrip[] = useMemo(
    () =>
      visibleTrips.flatMap((trip) =>
        trip.schedules
          .filter((schedule) => !onlyAvailable || seatsLeft(schedule) > 0)
          .map((schedule) => ({ trip, schedule })),
      ),
    [visibleTrips, onlyAvailable],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, DayTrip[]>();
    for (const item of allSchedules) {
      const list = map.get(item.schedule.date) ?? [];
      list.push(item);
      map.set(item.schedule.date, list);
    }
    return map;
  }, [allSchedules]);

  const firstInMonth = useMemo(() => {
    const days = [...byDate.keys()].filter((day) => day.startsWith(monthPrefix)).sort();
    return days[0] ?? `${monthPrefix}-01`;
  }, [byDate, monthPrefix]);

  const monthItems = useMemo(() => allSchedules.filter((item) => item.schedule.date.startsWith(monthPrefix)), [allSchedules, monthPrefix]);
  const monthCapacity = monthItems.reduce((sum, item) => sum + (Number(item.schedule.capacity) || 0), 0);
  const monthBooked = monthItems.reduce((sum, item) => sum + (Number(item.schedule.booked) || 0), 0);
  const monthRevenue = monthItems.reduce((sum, item) => sum + (Number(item.schedule.booked) || 0) * (Number(item.trip.adultPrice) || 0), 0);
  const monthTrips = new Set(monthItems.map((item) => item.trip.id)).size;

  const upcoming = useMemo(
    () =>
      [...allSchedules]
        .filter((item) => item.schedule.date >= today)
        .sort((a, b) => `${a.schedule.date}${a.schedule.departureTime}`.localeCompare(`${b.schedule.date}${b.schedule.departureTime}`))
        .slice(0, 6),
    [allSchedules, today],
  );

  const shiftMonth = (delta: number) => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
    setSelected(null);
  };

  const jumpToToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(localIso(now));
  };

  const goToDate = (day: string) => {
    const [y, m] = day.split('-').map(Number);
    setCursor({ year: y, month: m - 1 });
    setSelected(day);
  };

  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const leadingBlanks = new Date(cursor.year, cursor.month, 1).getDay();
  const selectedDate = selected && selected.startsWith(monthPrefix) ? selected : firstInMonth;
  const dayTrips = byDate.get(selectedDate) ?? [];
  const dayBooked = dayTrips.reduce((sum, item) => sum + (Number(item.schedule.booked) || 0), 0);
  const dayCapacity = dayTrips.reduce((sum, item) => sum + (Number(item.schedule.capacity) || 0), 0);
  const todayTrips = byDate.get(today)?.length ?? 0;

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'مواعيد الشهر', value: formatInt(monthItems.length), hint: `${formatInt(monthTrips)} رحلة مختلفة`, icon: 'calendar' as const, tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' },
          { label: 'المقاعد المحجوزة', value: `${formatInt(monthBooked)} / ${formatInt(monthCapacity)}`, hint: `إشغال ${percent(monthBooked, monthCapacity)}%`, icon: 'users' as const, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200' },
          { label: 'الإيراد التقديري', value: compactSAR(monthRevenue), hint: 'محسوب من المقاعد المحجوزة', icon: 'wallet' as const, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200' },
          { label: 'رحلات اليوم', value: formatInt(todayTrips), hint: todayTrips ? 'لا تنسي تجهيز الفريق' : 'لا رحلات اليوم', icon: 'zap' as const, tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200' },
        ].map((stat) => (
          <div key={stat.label} className="card card-hover flex items-center gap-3 p-4">
            <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', stat.tone)}>
              <Icon name={stat.icon} size={19} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[0.68rem] font-bold text-ink-soft">{stat.label}</p>
              <p className="truncate text-[1.02rem] font-extrabold tabular-nums">{stat.value}</p>
              <p className="truncate text-[0.6rem] text-ink-soft/70">{stat.hint}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <section className="card p-4 sm:p-5" aria-label="تقويم الشهر">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => shiftMonth(-1)} className="icon-btn size-9 rounded-xl" aria-label="الشهر السابق">
                <Icon name="chevronRight" size={16} />
              </button>
              <button type="button" onClick={() => shiftMonth(1)} className="icon-btn size-9 rounded-xl" aria-label="الشهر التالي">
                <Icon name="chevronLeft" size={16} />
              </button>
            </div>
            <h2 className="text-lg font-extrabold">
              {MONTHS[cursor.month]} <span className="text-ink-soft">{cursor.year}</span>
            </h2>
            <button type="button" onClick={jumpToToday} className="btn btn-soft btn-sm">
              <Icon name="calendar" size={13} /> اليوم
            </button>
            <div className="ms-auto flex flex-wrap items-center gap-2">
              <label className="relative flex h-9 items-center gap-2 rounded-xl border border-line bg-surface px-2.5">
                <Icon name="search" size={13} className="text-ink-soft" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن رحلة…" className="w-32 bg-transparent text-[0.72rem] outline-none sm:w-40" />
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[0.7rem] font-bold">
                <input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} className="size-3.5 accent-[#39785d]" />
                المتاح فقط
              </label>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center sm:gap-1.5">
            {WEEKDAYS.map((day) => (
              <span key={day} className="pb-1 text-[0.62rem] font-bold text-ink-soft sm:text-[0.7rem]">{day}</span>
            ))}
            {Array.from({ length: leadingBlanks }, (_, index) => (
              <span key={`blank-${index}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const dayNumber = index + 1;
              const date = `${cursor.year}-${pad(cursor.month + 1)}-${pad(dayNumber)}`;
              const items = byDate.get(date) ?? [];
              const booked = items.reduce((sum, item) => sum + (Number(item.schedule.booked) || 0), 0);
              const capacity = items.reduce((sum, item) => sum + (Number(item.schedule.capacity) || 0), 0);
              const tone = occupancyTone(booked, capacity);
              const isSelected = date === selectedDate;
              const isToday = date === today;
              const isPast = date < today;
              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => setSelected(date)}
                  aria-pressed={isSelected}
                  aria-label={`${dayNumber} ${MONTHS[cursor.month]}${items.length ? `، ${items.length} رحلة` : ''}`}
                  className={cn(
                    'relative flex min-h-14 flex-col items-center justify-start rounded-xl border p-1.5 text-[0.76rem] font-bold transition sm:min-h-[4.4rem]',
                    isSelected
                      ? 'border-pine bg-pine text-gold-soft shadow-md dark:border-gold/60'
                      : items.length
                        ? 'border-line bg-surface hover:border-gold/60 hover:bg-gold/10'
                        : 'border-transparent hover:bg-muted/60',
                    isPast && !isSelected && 'opacity-55',
                  )}
                >
                  <span className={cn('grid size-6 place-items-center rounded-full text-[0.7rem] tabular-nums', isToday && !isSelected && 'bg-gold/25 text-gold-text', isToday && isSelected && 'bg-white/15')}>
                    {dayNumber}
                  </span>
                  {items.length > 0 && (
                    <>
                      <span className={cn('mt-0.5 text-[0.56rem] font-extrabold sm:text-[0.6rem]', isSelected ? 'text-gold-soft/90' : 'text-ink-soft')}>{items.length} رحلة</span>
                      <span className="mt-auto flex w-full items-center gap-0.5">
                        <span className={cn('h-1 flex-1 overflow-hidden rounded-full', isSelected ? 'bg-white/20' : 'bg-muted')}>
                          <span className={cn('block h-full rounded-full', isSelected ? 'bg-gold' : tone.bar)} style={{ width: `${Math.min(100, percent(booked, capacity))}%` }} />
                        </span>
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3 text-[0.62rem] text-ink-soft">
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-emerald-500" /> متاح</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-gold" /> جيد</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-amber-500" /> شبه مكتمل</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-rose-500" /> مكتمل</span>
            <span className="ms-auto flex items-center gap-1"><span className="size-2 rounded-full border border-gold" /> اليوم</span>
          </div>
        </section>

        <div className="space-y-4">
          <section className="card p-4 sm:p-5" aria-live="polite">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-[0.66rem] font-bold text-gold-text">تفاصيل اليوم</p>
                <h2 className="text-[1rem] font-extrabold">{formatDay(selectedDate)}</h2>
                <p className="text-[0.66rem] text-ink-soft">
                  {dayTrips.length ? `${formatInt(dayTrips.length)} رحلة · ${formatInt(dayBooked)} / ${formatInt(dayCapacity)} مقعد` : 'لا رحلات مجدولة'}
                </p>
              </div>
              {selectedDate === today && <span className="pill bg-gold/20 text-gold-text">اليوم</span>}
            </div>

            {dayTrips.length === 0 ? (
              <div className="grid place-items-center gap-2 py-10 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-muted text-ink-soft"><Icon name="calendar" size={26} /></span>
                <p className="text-sm font-extrabold">لا توجد رحلات في هذا اليوم</p>
                <p className="text-[0.7rem] text-ink-soft">اختاري يومًا يحتوي على مؤشر ملوّن.</p>
                <button type="button" onClick={() => goToDate(upcoming[0]?.schedule.date ?? today)} className="btn btn-soft btn-sm mt-1">أقرب رحلة</button>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {dayTrips
                  .slice()
                  .sort((a, b) => a.schedule.departureTime.localeCompare(b.schedule.departureTime))
                  .map(({ trip, schedule }) => {
                    const left = seatsLeft(schedule);
                    const tone = occupancyTone(schedule.booked, schedule.capacity);
                    return (
                      <li key={schedule.id} className="overflow-hidden rounded-2xl border border-line">
                        <div className={cn('flex items-center justify-between gap-2 bg-gradient-to-l p-2.5 text-ivory', ART_TONE[trip.art] ?? 'from-pine to-pine-deep')}>
                          <div className="min-w-0">
                            <p className="truncate text-[0.8rem] font-extrabold">{trip.title}</p>
                            <p className="truncate text-[0.6rem] text-ivory/70">{trip.meetingPoint || trip.slug}</p>
                          </div>
                          <span className="shrink-0 rounded-lg bg-black/25 px-2 py-1 text-[0.66rem] font-bold tabular-nums">{schedule.departureTime || '—'}</span>
                        </div>
                        <div className="space-y-2 p-2.5">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                              <div className={cn('h-full rounded-full', tone.bar)} style={{ width: `${Math.min(100, percent(schedule.booked, schedule.capacity))}%` }} />
                            </div>
                            <span className="text-[0.64rem] font-bold tabular-nums">{percent(schedule.booked, schedule.capacity)}%</span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-[0.66rem] text-ink-soft">
                              <b className="text-ink">{formatInt(schedule.booked)}</b> / {formatInt(schedule.capacity)} · متبقٍ <b className={tone.text}>{formatInt(left)}</b>
                            </span>
                            <span className={cn('pill text-[0.6rem]', left === 0 ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200' : left <= 5 ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200')}>
                              {left === 0 ? 'مكتمل' : left <= 5 ? `آخر ${formatInt(left)}` : 'متاح'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[0.64rem] font-bold text-ink-soft">{formatSAR(trip.adultPrice)} / بالغ</span>
                            <div className="flex gap-1.5">
                              <Link href="/trip-media" className="btn btn-soft btn-sm px-2 py-1 text-[0.62rem]">المحتوى</Link>
                              <Link href="/trips" className="btn btn-pine btn-sm px-2 py-1 text-[0.62rem]">إدارة</Link>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            )}
          </section>

          <section className="card p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-[0.92rem] font-extrabold"><Icon name="clock" size={16} className="text-gold-text" /> أقرب الانطلاقات</h2>
            {upcoming.length ? (
              <ul className="space-y-1.5">
                {upcoming.map(({ trip, schedule }) => (
                  <li key={schedule.id}>
                    <button type="button" onClick={() => goToDate(schedule.date)} className="flex w-full items-center gap-2.5 rounded-xl border border-transparent p-1.5 text-start transition hover:border-line hover:bg-surface-2">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-[0.58rem] font-extrabold leading-tight text-ink-soft">
                        {schedule.date.slice(8)}<br />{MONTHS[Number(schedule.date.slice(5, 7)) - 1]?.slice(0, 3)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.74rem] font-bold">{trip.title}</p>
                        <p className="text-[0.6rem] text-ink-soft">{schedule.departureTime} · متبقٍ {formatInt(seatsLeft(schedule))}</p>
                      </div>
                      <Icon name="chevronLeft" size={13} className="shrink-0 text-ink-soft" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-center text-[0.75rem] text-ink-soft">لا انطلاقات قادمة.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
