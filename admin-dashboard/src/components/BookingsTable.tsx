'use client';

import { useEffect, useMemo, useState } from 'react';
import { bookingStatusLabel, paymentMethodLabel, type BookingStatus } from '@taybah/shared';
import type { AdminBooking } from '@/services/admin';
import { cn, compactSAR, downloadCsv, formatDateTime, formatDay, formatInt, formatSAR, formatTime, initials, isoDate, percent, statusTone } from '@/lib/utils';
import { Icon } from '@/components/ui/Icon';
import { Drawer } from '@/components/ui/Drawer';
import { useToast } from '@/components/ui/Toast';

interface ScheduleInfo {
  id: string;
  tripId: string;
  date: string;
  departureTime: string;
  capacity: number;
  booked: number;
}

interface Props {
  bookings: AdminBooking[];
  tripTitles: Record<string, string>;
  schedules: ScheduleInfo[];
  initialStatus?: BookingStatus;
  initialQuery?: string;
}

type BookingPatch = { status?: BookingStatus; paid?: number; adminNote?: string };

const FILTERS: Array<BookingStatus | 'all'> = ['all', 'pending', 'confirmed', 'waiting_list', 'in_progress', 'completed', 'cancelled'];
const PAGE_SIZES = [8, 15, 30];

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function Stat({ label, value, hint, icon, tone }: { label: string; value: string; hint?: string; icon: 'ticket' | 'inbox' | 'badgeCheck' | 'wallet' | 'alert'; tone: string }) {
  return (
    <div className="card card-hover flex items-center gap-3 p-3.5">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', tone)}>
        <Icon name={icon} size={19} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[0.68rem] font-bold text-ink-soft">{label}</p>
        <p className="truncate text-[1.05rem] font-extrabold tabular-nums">{value}</p>
        {hint && <p className="truncate text-[0.6rem] text-ink-soft/70">{hint}</p>}
      </div>
    </div>
  );
}

export function BookingsTable({ bookings, tripTitles, schedules, initialStatus, initialQuery }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<AdminBooking[]>(bookings);
  const [filter, setFilter] = useState<BookingStatus | 'all'>(initialStatus ?? 'all');
  const [query, setQuery] = useState(initialQuery ?? '');
  const [tripFilter, setTripFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [unpaidOnly, setUnpaidOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detailId, setDetailId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [paidDraft, setPaidDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const scheduleById = useMemo(() => new Map(schedules.map((s) => [s.id, s])), [schedules]);

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: rows.length };
    for (const row of rows) base[row.status] = (base[row.status] ?? 0) + 1;
    return base;
  }, [rows]);

  const totals = useMemo(() => {
    let revenue = 0;
    let paid = 0;
    let unpaid = 0;
    let pending = 0;
    for (const b of rows) {
      revenue += b.total;
      paid += b.paid;
      unpaid += Math.max(0, b.total - b.paid);
      if (b.status === 'pending') pending += 1;
    }
    return { revenue, paid, unpaid, pending };
  }, [rows]);

  const activeFilters = filter !== 'all' || !!query || tripFilter !== 'all' || methodFilter !== 'all' || !!dateFrom || !!dateTo || unpaidOnly;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = rows.filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false;
      if (tripFilter !== 'all' && b.tripId !== tripFilter) return false;
      if (methodFilter !== 'all' && b.paymentMethod !== methodFilter) return false;
      if (unpaidOnly && b.total - b.paid <= 0) return false;
      if (dateFrom || dateTo) {
        const day = isoDate(b.createdAt);
        if (dateFrom && day < dateFrom) return false;
        if (dateTo && day > dateTo) return false;
      }
      if (term) {
        const haystack = `${b.customerName} ${b.code} ${b.phone} ${b.country} ${b.email} ${tripTitles[b.tripId] ?? ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
    list.sort((a, b) => {
      if (sort === 'newest') return (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0);
      if (sort === 'oldest') return (new Date(a.createdAt).getTime() || 0) - (new Date(b.createdAt).getTime() || 0);
      if (sort === 'amount-desc') return b.total - a.total;
      if (sort === 'amount-asc') return a.total - b.total;
      if (sort === 'name') return a.customerName.localeCompare(b.customerName, 'ar');
      if (sort === 'remaining') return b.total - b.paid - (a.total - a.paid);
      return 0;
    });
    return list;
  }, [rows, filter, query, tripFilter, methodFilter, unpaidOnly, dateFrom, dateTo, sort, tripTitles]);

  const filterKey = `${filter}|${query}|${tripFilter}|${methodFilter}|${dateFrom}|${dateTo}|${unpaidOnly}|${sort}|${pageSize}`;
  useEffect(() => {
    setPage(1);
  }, [filterKey]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  const detail = detailId ? rows.find((row) => row.id === detailId) ?? null : null;

  const openDetail = (booking: AdminBooking) => {
    setDetailId(booking.id);
    setNoteDraft(booking.adminNote);
    setPaidDraft(String(booking.paid));
  };

  const applyLocal = (id: string, patch: BookingPatch) => {
    setRows((current) =>
      current.map((row) => {
        if (row.id !== id) return row;
        const next = { ...row, ...patch };
        if (typeof patch.paid === 'number') next.paymentStatus = row.total > 0 && patch.paid >= row.total ? 'paid' : patch.paid > 0 ? 'partial' : 'unpaid';
        return next;
      }),
    );
  };

  const patchBooking = async (id: string, patch: BookingPatch, successMessage: string) => {
    setBusyId(id);
    try {
      const res = await fetch('/api/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) throw new Error();
      applyLocal(id, patch);
      toast.success(successMessage);
    } catch {
      toast.error('تعذر تحديث الحجز. تحققي من الاتصال وصلاحية الجلسة.');
    } finally {
      setBusyId(null);
    }
  };

  const bulkStatus = async (status: BookingStatus) => {
    const ids = [...selected];
    if (!ids.length) return;
    setBulkBusy(true);
    try {
      const results = await Promise.all(
        ids.map(async (id) => {
          try {
            const res = await fetch('/api/bookings', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id, status }),
            });
            return res.ok;
          } catch {
            return false;
          }
        }),
      );
      const okIds = ids.filter((_, index) => results[index]);
      setRows((current) => current.map((row) => (okIds.includes(row.id) ? { ...row, status } : row)));
      setSelected(new Set());
      if (okIds.length) toast.success(`تم تحديث ${formatInt(okIds.length)} حجز إلى «${bookingStatusLabel[status]}».`);
      if (okIds.length < ids.length) toast.error(`تعذر تحديث ${formatInt(ids.length - okIds.length)} حجز.`);
    } finally {
      setBulkBusy(false);
    }
  };

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} تم النسخ.`);
    } catch {
      toast.error('تعذر النسخ من المتصفح.');
    }
  };

  const exportCsv = () => {
    const header = ['رقم الحجز', 'العميل', 'الدولة', 'الهاتف', 'البريد', 'الرحلة', 'البالغون', 'الأطفال', 'الإجمالي', 'المدفوع', 'المتبقي', 'طريقة الدفع', 'الحالة', 'التاريخ'];
    const body = filtered.map((b) => [
      b.code,
      b.customerName,
      b.country,
      b.phone,
      b.email,
      tripTitles[b.tripId] ?? '',
      b.adults,
      b.children,
      b.total,
      b.paid,
      Math.max(0, b.total - b.paid),
      paymentMethodLabel[b.paymentMethod],
      bookingStatusLabel[b.status],
      formatDateTime(b.createdAt),
    ]);
    downloadCsv(`حجوزات-${isoDate(new Date()) || 'today'}.csv`, [header, ...body]);
    toast.success(`تم تصدير ${formatInt(filtered.length)} حجزًا.`);
  };

  const resetFilters = () => {
    setFilter('all');
    setQuery('');
    setTripFilter('all');
    setMethodFilter('all');
    setDateFrom('');
    setDateTo('');
    setUnpaidOnly(false);
    setSort('newest');
  };

  const printVoucher = (booking: AdminBooking) => {
    const schedule = scheduleById.get(booking.scheduleId);
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>قسيمة ${escapeHtml(booking.code)}</title>
    <style>
      *{box-sizing:border-box}body{font-family:Tahoma,system-ui,sans-serif;margin:0;padding:32px;background:#f6f2e9;color:#14281f}
      .v{max-width:640px;margin:auto;background:#fff;border:1px solid #e2d8c4;border-radius:22px;overflow:hidden}
      .head{background:linear-gradient(120deg,#0b2c22,#103e32);color:#f8f3e9;padding:26px 30px}
      .head h1{margin:0;font-size:24px;color:#f6e7c1}.head p{margin:4px 0 0;font-size:12px;opacity:.75}
      .body{padding:26px 30px}.row{display:flex;justify-content:space-between;gap:16px;border-bottom:1px dashed #e2d8c4;padding:10px 0;font-size:14px}
      .row span{color:#52625a}.row b{max-width:65%;text-align:left}.code{display:inline-block;margin-top:8px;background:#f6e7c1;color:#0b2c22;border-radius:999px;padding:5px 14px;font-weight:700;letter-spacing:.5px}
      .foot{padding:18px 30px;background:#faf6ee;font-size:11px;color:#52625a;text-align:center}
      @media print{body{background:#fff;padding:0}.v{border:0;border-radius:0}}
    </style></head><body><div class="v">
      <div class="head"><h1>مزارات المدينة</h1><p>قسيمة حجز — لوحة تحكم مروة</p><span class="code">${escapeHtml(booking.code)}</span></div>
      <div class="body">
        <div class="row"><span>العميل</span><b>${escapeHtml(booking.customerName)}</b></div>
        <div class="row"><span>الهاتف</span><b dir="ltr">${escapeHtml(booking.phone || '—')}</b></div>
        <div class="row"><span>الدولة</span><b>${escapeHtml(booking.country || '—')}</b></div>
        <div class="row"><span>الرحلة</span><b>${escapeHtml(tripTitles[booking.tripId] ?? '—')}</b></div>
        <div class="row"><span>الموعد</span><b>${escapeHtml(schedule ? `${formatDay(schedule.date)} — ${schedule.departureTime}` : '—')}</b></div>
        <div class="row"><span>عدد الأشخاص</span><b>${formatInt(booking.adults)} بالغ · ${formatInt(booking.children)} طفل</b></div>
        <div class="row"><span>الإجمالي</span><b>${escapeHtml(formatSAR(booking.total))}</b></div>
        <div class="row"><span>المدفوع</span><b>${escapeHtml(formatSAR(booking.paid))}</b></div>
        <div class="row"><span>المتبقي</span><b>${escapeHtml(formatSAR(Math.max(0, booking.total - booking.paid)))}</b></div>
        <div class="row"><span>طريقة الدفع</span><b>${escapeHtml(paymentMethodLabel[booking.paymentMethod])}</b></div>
        <div class="row"><span>الحالة</span><b>${escapeHtml(bookingStatusLabel[booking.status])}</b></div>
      </div>
      <div class="foot">أهلًا بكم في رحاب طيبة — نتمنى لكم رحلة مباركة. للتواصل: 0500000000</div>
    </div></body></html>`;
    const popup = window.open('', '_blank', 'width=760,height=900');
    if (!popup) {
      toast.error('المتصفح منع فتح نافذة الطباعة.');
      return;
    }
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    window.setTimeout(() => popup.print(), 350);
  };

  const toggleSelect = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pageIds = pageRows.map((row) => row.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const scheduleLabel = (booking: AdminBooking) => {
    const schedule = scheduleById.get(booking.scheduleId);
    if (!schedule) return '—';
    const isToday = isoDate(schedule.date) === isoDate(new Date());
    return `${isToday ? 'اليوم' : formatDay(schedule.date)} · ${schedule.departureTime || ''}`;
  };

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Stat label="إجمالي الحجوزات" value={formatInt(rows.length)} hint={`${formatInt(filtered.length)} بعد الفلترة`} icon="ticket" tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200" />
        <Stat label="بانتظار التأكيد" value={formatInt(totals.pending)} hint="تحتاج مراجعة" icon="inbox" tone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200" />
        <Stat label="مؤكدة ومكتملة" value={formatInt((counts.confirmed ?? 0) + (counts.completed ?? 0))} hint="حجوزات نشطة" icon="badgeCheck" tone="bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200" />
        <Stat label="المحصّل" value={compactSAR(totals.paid)} hint={`من ${compactSAR(totals.revenue)}`} icon="wallet" tone="bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200" />
        <Stat label="مبالغ متبقية" value={compactSAR(totals.unpaid)} hint={`${formatInt(rows.filter((b) => b.total - b.paid > 0).length)} حجز`} icon="alert" tone="bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200" />
      </section>

      <section className="card p-3.5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="no-scrollbar -mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1">
              {FILTERS.map((value) => {
                const count = counts[value] ?? 0;
                return (
                  <button key={value} type="button" onClick={() => setFilter(value)} className={cn('chip', filter === value && 'chip-active')} aria-pressed={filter === value}>
                    {value === 'all' ? 'الكل' : bookingStatusLabel[value]}
                    <span className={cn('grid min-w-4 place-items-center rounded-full px-1 text-[0.6rem] font-extrabold', filter === value ? 'bg-black/15' : 'bg-muted')}>{formatInt(count)}</span>
                  </button>
                );
              })}
            </div>
            <label className="relative ms-auto flex min-h-10 min-w-52 flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-3 sm:flex-none">
              <Icon name="search" size={15} className="shrink-0 text-ink-soft" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث بالاسم أو رقم الحجز أو الهاتف…" className="w-full bg-transparent text-[0.8rem] outline-none sm:w-64" />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="مسح البحث" className="text-ink-soft hover:text-ink">
                  <Icon name="close" size={14} />
                </button>
              )}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select value={tripFilter} onChange={(event) => setTripFilter(event.target.value)} className="field h-9 w-auto min-w-36 py-0 text-[0.76rem]" aria-label="فلترة حسب الرحلة">
              <option value="all">كل الرحلات</option>
              {Object.entries(tripTitles).map(([id, title]) => (
                <option key={id} value={id}>{title}</option>
              ))}
            </select>
            <select value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)} className="field h-9 w-auto min-w-32 py-0 text-[0.76rem]" aria-label="طريقة الدفع">
              <option value="all">كل طرق الدفع</option>
              <option value="on_meeting">الدفع عند التجمع</option>
              <option value="deposit">دفع عربون</option>
              <option value="bank_transfer">تحويل بنكي</option>
            </select>
            <label className="flex items-center gap-1.5 text-[0.68rem] font-bold text-ink-soft">
              من
              <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="field h-9 w-32 py-0 text-[0.72rem]" aria-label="من تاريخ" />
            </label>
            <label className="flex items-center gap-1.5 text-[0.68rem] font-bold text-ink-soft">
              إلى
              <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="field h-9 w-32 py-0 text-[0.72rem]" aria-label="إلى تاريخ" />
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[0.72rem] font-bold">
              <input type="checkbox" checked={unpaidOnly} onChange={(event) => setUnpaidOnly(event.target.checked)} className="size-3.5 accent-[#39785d]" />
              متبقي فقط
            </label>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="field h-9 w-auto min-w-28 py-0 text-[0.76rem]" aria-label="ترتيب">
              <option value="newest">الأحدث</option>
              <option value="oldest">الأقدم</option>
              <option value="amount-desc">الأعلى مبلغًا</option>
              <option value="amount-asc">الأقل مبلغًا</option>
              <option value="remaining">الأكثر متبقيًا</option>
              <option value="name">الاسم</option>
            </select>
            {activeFilters && (
              <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
                <Icon name="close" size={13} /> مسح الفلاتر
              </button>
            )}
            <div className="ms-auto flex gap-2">
              <button type="button" onClick={exportCsv} className="btn btn-soft btn-sm">
                <Icon name="download" size={14} /> تصدير CSV
              </button>
              <button type="button" onClick={() => window.location.reload()} className="btn btn-soft btn-sm" aria-label="تحديث البيانات">
                <Icon name="refresh" size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--card-shadow)]">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[1050px]">
            <thead>
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="تحديد كل الصفحة"
                    checked={allPageSelected}
                    onChange={() => {
                      setSelected((current) => {
                        const next = new Set(current);
                        if (allPageSelected) pageIds.forEach((id) => next.delete(id));
                        else pageIds.forEach((id) => next.add(id));
                        return next;
                      });
                    }}
                    className="size-4 accent-[#39785d]"
                  />
                </th>
                <th>رقم الحجز</th>
                <th>العميل</th>
                <th>الرحلة</th>
                <th>الأشخاص</th>
                <th>الدفع</th>
                <th>الحالة</th>
                <th className="text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((b) => {
                const remaining = Math.max(0, b.total - b.paid);
                return (
                  <tr key={b.id} className="cursor-pointer" onClick={() => openDetail(b)}>
                    <td onClick={(event) => event.stopPropagation()}>
                      <input type="checkbox" aria-label={`تحديد حجز ${b.code}`} checked={selected.has(b.id)} onChange={() => toggleSelect(b.id)} className="size-4 accent-[#39785d]" />
                    </td>
                    <td>
                      <span className="flex items-center gap-1.5">
                        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.7rem] font-bold" dir="ltr">{b.code}</span>
                        <button
                          type="button"
                          className="text-ink-soft transition hover:text-gold-text"
                          aria-label="نسخ رقم الحجز"
                          onClick={(event) => {
                            event.stopPropagation();
                            void copy(b.code, 'رقم الحجز');
                          }}
                        >
                          <Icon name="copy" size={12} />
                        </button>
                      </span>
                      <p className="mt-0.5 text-[0.62rem] text-ink-soft">{formatDateTime(b.createdAt)}</p>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pine text-[0.66rem] font-extrabold text-gold-soft">{initials(b.customerName)}</span>
                        <div className="min-w-0">
                          <p className="truncate font-extrabold">{b.customerName}</p>
                          <p className="truncate text-[0.65rem] text-ink-soft">
                            {b.country || '—'}
                            {b.phone ? ` · ${b.phone}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="max-w-44 truncate font-bold">{tripTitles[b.tripId] ?? '—'}</p>
                      <p className="text-[0.65rem] text-ink-soft">{scheduleLabel(b)}</p>
                    </td>
                    <td className="whitespace-nowrap">
                      <span className="font-extrabold tabular-nums">{formatInt(b.adults + b.children)}</span>
                      <p className="text-[0.62rem] text-ink-soft">{formatInt(b.adults)} بالغ · {formatInt(b.children)} طفل</p>
                    </td>
                    <td>
                      <p className="text-[0.76rem] font-bold">{paymentMethodLabel[b.paymentMethod]}</p>
                      <p className={cn('text-[0.65rem] font-bold', remaining > 0 ? 'text-rose-600 dark:text-rose-300' : 'text-emerald-600 dark:text-emerald-300')}>
                        {remaining > 0 ? `متبقي ${formatSAR(remaining)}` : 'مدفوع بالكامل'}
                      </p>
                    </td>
                    <td>
                      <span className={cn('pill', statusTone(b.status))}>{bookingStatusLabel[b.status]}</span>
                    </td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        {b.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === b.id}
                              onClick={() => void patchBooking(b.id, { status: 'confirmed' }, 'تم تأكيد الحجز وإشعار العميل.')}
                              className="btn btn-sm bg-pine text-gold-soft dark:bg-gold dark:text-pine-deep"
                            >
                              تأكيد
                            </button>
                            <button
                              type="button"
                              disabled={busyId === b.id}
                              onClick={() => void patchBooking(b.id, { status: 'rejected' }, 'تم رفض الحجز.')}
                              className="btn btn-soft btn-sm"
                            >
                              رفض
                            </button>
                          </>
                        )}
                        <button type="button" onClick={() => openDetail(b)} className="icon-btn size-8 rounded-lg" aria-label="تفاصيل الحجز">
                          <Icon name="eye" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {pageRows.length === 0 && (
          <div className="grid place-items-center gap-2 px-4 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-muted text-ink-soft">
              <Icon name="inbox" size={26} />
            </span>
            <p className="text-sm font-extrabold">لا توجد حجوزات مطابقة</p>
            <p className="text-xs text-ink-soft">جرّبي تغيير الفلاتر أو مسح البحث.</p>
            <button type="button" onClick={resetFilters} className="btn btn-soft btn-sm mt-1">مسح الفلاتر</button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <p className="text-[0.7rem] text-ink-soft">
            عرض <b>{formatInt(pageRows.length)}</b> من <b>{formatInt(filtered.length)}</b> حجز
            {selected.size > 0 && <span className="ms-2 text-gold-text">· محدد {formatInt(selected.size)}</span>}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))} className="field h-8 w-auto py-0 pe-7 text-[0.7rem]" aria-label="عدد الصفوف">
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size} / صفحة</option>
              ))}
            </select>
            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} className="icon-btn size-8 rounded-lg" aria-label="السابق">
              <Icon name="chevronRight" size={15} />
            </button>
            <span className="text-[0.72rem] font-bold tabular-nums">{safePage} / {totalPages}</span>
            <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} className="icon-btn size-8 rounded-lg" aria-label="التالي">
              <Icon name="chevronLeft" size={15} />
            </button>
          </div>
        </div>
      </section>

      {selected.size > 0 && (
        <div className="fixed bottom-4 left-1/2 z-50 flex max-w-[94vw] -translate-x-1/2 flex-wrap items-center gap-2 rounded-2xl border border-gold/40 bg-pine p-2.5 pe-3 text-ivory shadow-2xl">
          <span className="grid size-8 place-items-center rounded-xl bg-gold text-[0.72rem] font-extrabold text-pine-deep tabular-nums">{selected.size}</span>
          <span className="text-[0.78rem] font-bold">حجز محدد</span>
          <span className="hidden text-[0.7rem] text-ivory/60 sm:inline">
            إجمالي {compactSAR(rows.filter((row) => selected.has(row.id)).reduce((sum, row) => sum + row.total, 0))}
          </span>
          <button type="button" disabled={bulkBusy} onClick={() => void bulkStatus('confirmed')} className="btn btn-gold btn-sm">تأكيد الكل</button>
          <button type="button" disabled={bulkBusy} onClick={() => void bulkStatus('cancelled')} className="btn btn-sm border border-white/20 text-ivory hover:bg-white/10">إلغاء الكل</button>
          <button type="button" onClick={() => setSelected(new Set())} className="icon-btn icon-btn-dark size-8" aria-label="إلغاء التحديد">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <Drawer
        open={!!detail}
        onClose={() => setDetailId(null)}
        title={detail ? `حجز ${detail.code}` : 'تفاصيل الحجز'}
        subtitle={detail ? `${detail.customerName} · ${tripTitles[detail.tripId] ?? '—'}` : undefined}
        footer={
          detail && (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => printVoucher(detail)} className="btn btn-soft flex-1">
                <Icon name="print" size={15} /> طباعة القسيمة
              </button>
              <button type="button" onClick={() => setDetailId(null)} className="btn btn-pine flex-1">إغلاق</button>
            </div>
          )
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn('pill text-[0.75rem]', statusTone(detail.status))}>{bookingStatusLabel[detail.status]}</span>
              <span className="pill bg-muted text-ink-soft">{paymentMethodLabel[detail.paymentMethod]}</span>
              <span className="ms-auto text-[0.66rem] text-ink-soft">{formatDateTime(detail.createdAt)}</span>
            </div>

            {['cancelled', 'rejected'].includes(detail.status) ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[0.75rem] font-bold text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200">
                هذا الحجز {bookingStatusLabel[detail.status]}. يمكنك إعادة تأكيده إذا تغيّرت الظروف.
              </p>
            ) : (
              <div className="rounded-2xl border border-line bg-surface-2/60 p-3">
                <ol className="flex items-center justify-between gap-1">
                  {[
                    { status: 'pending', label: 'طلب' },
                    { status: 'confirmed', label: 'تأكيد' },
                    { status: 'in_progress', label: 'تنفيذ' },
                    { status: 'completed', label: 'اكتمال' },
                  ].map((step, index, arr) => {
                    const order = ['pending', 'confirmed', 'in_progress', 'completed'];
                    const currentIndex = order.indexOf(detail.status);
                    const stepIndex = order.indexOf(step.status);
                    const done = stepIndex <= currentIndex;
                    const active = stepIndex === currentIndex;
                    return (
                      <li key={step.status} className="flex flex-1 items-center gap-1.5 last:flex-none">
                        <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[0.6rem] font-extrabold', done ? 'bg-pine text-gold-soft dark:bg-gold dark:text-pine-deep' : 'bg-muted text-ink-soft', active && 'ring-2 ring-gold/50')}>
                          {done ? <Icon name="check" size={12} /> : index + 1}
                        </span>
                        <span className={cn('text-[0.65rem] font-bold', done ? 'text-ink' : 'text-ink-soft/60')}>{step.label}</span>
                        {index < arr.length - 1 && <span className={cn('h-px flex-1', stepIndex < currentIndex ? 'bg-pine dark:bg-gold' : 'bg-line')} />}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <section className="rounded-2xl border border-line p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 text-[0.8rem] font-extrabold">
                <Icon name="users" size={15} className="text-gold-text" /> بيانات العميل
              </h3>
              <dl className="grid grid-cols-2 gap-2 text-[0.76rem]">
                <div><dt className="text-[0.62rem] text-ink-soft">الاسم</dt><dd className="font-bold">{detail.customerName}</dd></div>
                <div><dt className="text-[0.62rem] text-ink-soft">الدولة</dt><dd className="font-bold">{detail.country || '—'}</dd></div>
                <div><dt className="text-[0.62rem] text-ink-soft">الهاتف</dt><dd className="font-bold" dir="ltr">{detail.phone || '—'}</dd></div>
                <div><dt className="text-[0.62rem] text-ink-soft">البريد</dt><dd className="truncate font-bold" dir="ltr">{detail.email || '—'}</dd></div>
              </dl>
              {detail.phone && (
                <div className="mt-2.5 flex gap-2">
                  <a href={`tel:${detail.phone}`} className="btn btn-soft btn-sm flex-1"><Icon name="phone" size={13} /> اتصال</a>
                  <a href={`https://wa.me/${detail.phone.replace(/[^\d]/g, '')}`} target="_blank" rel="noreferrer" className="btn btn-soft btn-sm flex-1"><Icon name="whatsapp" size={13} /> واتساب</a>
                  <button type="button" onClick={() => void copy(detail.phone, 'رقم الهاتف')} className="icon-btn size-8 rounded-lg" aria-label="نسخ الهاتف"><Icon name="copy" size={13} /></button>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 text-[0.8rem] font-extrabold">
                <Icon name="route" size={15} className="text-gold-text" /> الرحلة والموعد
              </h3>
              <p className="text-[0.85rem] font-extrabold">{tripTitles[detail.tripId] ?? '—'}</p>
              <p className="mt-0.5 text-[0.72rem] text-ink-soft">{scheduleLabel(detail)}</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[0.72rem]">
                <div className="rounded-lg bg-surface-2 p-1.5"><p className="text-[0.6rem] text-ink-soft">بالغون</p><p className="font-extrabold">{formatInt(detail.adults)}</p></div>
                <div className="rounded-lg bg-surface-2 p-1.5"><p className="text-[0.6rem] text-ink-soft">أطفال</p><p className="font-extrabold">{formatInt(detail.children)}</p></div>
                <div className="rounded-lg bg-surface-2 p-1.5"><p className="text-[0.6rem] text-ink-soft">الإجمالي</p><p className="font-extrabold">{compactSAR(detail.total)}</p></div>
              </div>
            </section>

            <section className="rounded-2xl border border-line p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 text-[0.8rem] font-extrabold">
                <Icon name="wallet" size={15} className="text-gold-text" /> الدفع
              </h3>
              <div className="mb-1 flex items-baseline justify-between text-[0.76rem]">
                <span className="text-ink-soft">المدفوع</span>
                <span className="font-extrabold tabular-nums">{formatSAR(detail.paid)} <span className="text-[0.65rem] font-normal text-ink-soft">من {formatSAR(detail.total)}</span></span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-gradient-to-l from-[#39785d] to-[#c5a46d]" style={{ width: `${Math.min(100, percent(detail.paid, detail.total))}%` }} />
              </div>
              <p className={cn('mt-1 text-[0.68rem] font-bold', detail.total - detail.paid > 0 ? 'text-rose-600 dark:text-rose-300' : 'text-emerald-600 dark:text-emerald-300')}>
                {detail.total - detail.paid > 0 ? `المتبقي ${formatSAR(detail.total - detail.paid)}` : 'مدفوع بالكامل'}
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={paidDraft}
                  onChange={(event) => setPaidDraft(event.target.value)}
                  className="field h-9 flex-1 py-0 text-[0.78rem]"
                  aria-label="المبلغ المدفوع"
                  dir="ltr"
                />
                <button type="button" disabled={busyId === detail.id} onClick={() => void patchBooking(detail.id, { paid: Math.max(0, Number(paidDraft) || 0) }, 'تم تحديث المبلغ المدفوع.')} className="btn btn-soft btn-sm">حفظ</button>
                <button type="button" disabled={busyId === detail.id || detail.paid >= detail.total} onClick={() => { setPaidDraft(String(detail.total)); void patchBooking(detail.id, { paid: detail.total }, 'تم تسجيل سداد كامل.'); }} className="btn btn-pine btn-sm">سداد كامل</button>
              </div>
            </section>

            <section className="rounded-2xl border border-line p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 text-[0.8rem] font-extrabold">
                <Icon name="edit" size={15} className="text-gold-text" /> ملاحظات إدارية
              </h3>
              {detail.customerMessage && (
                <p className="mb-2 rounded-lg bg-surface-2 p-2 text-[0.72rem] text-ink-soft">رسالة العميل: {detail.customerMessage}</p>
              )}
              <textarea value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} rows={3} placeholder="ملاحظة داخلية لا تظهر للعميل…" className="field text-[0.78rem]" />
              <button type="button" disabled={busyId === detail.id || noteDraft === detail.adminNote} onClick={() => void patchBooking(detail.id, { adminNote: noteDraft }, 'تم حفظ الملاحظة.')} className="btn btn-soft btn-sm mt-2 w-full">حفظ الملاحظة</button>
            </section>

            <section className="rounded-2xl border border-line p-3.5">
              <h3 className="mb-2 text-[0.8rem] font-extrabold">تغيير الحالة</h3>
              <div className="grid grid-cols-2 gap-2">
                {(['confirmed', 'in_progress', 'completed', 'waiting_list', 'cancelled', 'pending'] as BookingStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={busyId === detail.id || detail.status === status}
                    onClick={() => void patchBooking(detail.id, { status }, `تم تغيير الحالة إلى «${bookingStatusLabel[status]}».`)}
                    className={cn('btn btn-sm', detail.status === status ? 'btn-pine' : 'btn-soft')}
                  >
                    {bookingStatusLabel[status]}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
}
