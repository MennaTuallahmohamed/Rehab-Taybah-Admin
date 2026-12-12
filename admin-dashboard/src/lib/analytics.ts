import 'server-only';
import { bookingStatusLabel, paymentMethodLabel } from '@taybah/shared';
import type {
  ActivityItem,
  AdminTask,
  CountrySlice,
  DashboardData,
  DashboardStats,
  Growth,
  LatestBooking,
  MonthlyPoint,
  PaymentMethodSlice,
  ReportsData,
  ReportTrip,
  ShellCounts,
  ShellNotification,
  StatusSlice,
  TopTrip,
  UpcomingDeparture,
} from '@/lib/dashboard-types';
import { formatInt, formatSAR, isoDate, monthKey, monthLabel, monthRange, percent, toDate } from '@/lib/utils';
import {
  getBookings,
  getCollectionRows,
  getGroups,
  getNotifications,
  getOffers,
  getPayments,
  getReviews,
  getTrips,
  getUsers,
  type AdminBooking,
  type Row,
} from '@/services/admin';
import type { Trip } from '@taybah/shared';

const REVENUE_STATUS = new Set(['confirmed', 'in_progress', 'completed']);
const CLOSED_STATUS = new Set(['cancelled', 'rejected']);
const STATUS_ORDER = ['pending', 'confirmed', 'waiting_list', 'in_progress', 'completed', 'cancelled', 'rejected'] as const;

interface Core {
  bookings: AdminBooking[];
  trips: Trip[];
  users: Row[];
  groups: Row[];
  payments: Row[];
  reviews: Row[];
  offers: Row[];
}

const keyOf = (value: unknown): string => isoDate(value);
const monthOf = (value: unknown): string => {
  const d = toDate(value);
  return d ? d.toISOString().slice(0, 7) : '';
};
const remaining = (b: AdminBooking): number => Math.max(0, b.total - b.paid);
const isCountable = (b: AdminBooking): boolean => !CLOSED_STATUS.has(b.status);
const revenueOf = (b: AdminBooking): number => (REVENUE_STATUS.has(b.status) ? b.total : 0);

async function loadCore(): Promise<Core> {
  const [bookings, trips, users, groups, payments, reviews, offers] = await Promise.all([
    getBookings(),
    getTrips(),
    getUsers(),
    getGroups(),
    getPayments(),
    getReviews(),
    getOffers(),
  ]);
  return { bookings, trips, users, groups, payments, reviews, offers };
}

function computeMonthly(core: Core): MonthlyPoint[] {
  const keys = monthRange(12);
  const bucket = new Map<string, MonthlyPoint>(
    keys.map((key) => [key, { month: key, label: monthLabel(key, true), bookings: 0, revenue: 0, customers: 0 }]),
  );
  for (const b of core.bookings) {
    const point = bucket.get(monthOf(b.createdAt));
    if (!point) continue;
    point.bookings += 1;
    point.revenue += revenueOf(b);
  }
  for (const u of core.users) {
    const role = String(u.role ?? '');
    if (role === 'admin' || role === 'super_admin') continue;
    const point = bucket.get(monthOf(u.createdAt));
    if (point) point.customers += 1;
  }
  return keys.map((key) => bucket.get(key)!);
}

function computeStats(core: Core, monthly: MonthlyPoint[]): DashboardStats {
  const today = keyOf(new Date());
  const current = monthly[monthly.length - 1];
  const windowEnd = new Date();
  windowEnd.setDate(windowEnd.getDate() + 30);

  let revenue = 0;
  let unpaidAmount = 0;
  let pendingPayments = 0;
  let travellers = 0;
  let counts = 0;
  let totalValue = 0;
  let conversionBase = 0;
  let conversionConfirmed = 0;

  for (const b of core.bookings) {
    revenue += revenueOf(b);
    if (isCountable(b)) {
      travellers += b.adults + b.children;
      if (b.total > 0) {
        counts += 1;
        totalValue += b.total;
      }
      const left = remaining(b);
      if (left > 0) {
        unpaidAmount += left;
        pendingPayments += 1;
      }
      conversionBase += 1;
      if (REVENUE_STATUS.has(b.status)) conversionConfirmed += 1;
    }
  }

  const upcomingSchedules = core.trips.flatMap((trip) =>
    trip.schedules
      .filter((s) => s.date >= today)
      .map((s) => ({ date: s.date, capacity: Number(s.capacity) || 0, booked: Number(s.booked) || 0 })),
  );
  const occupancySchedules = core.trips.flatMap((trip) =>
    trip.schedules
      .filter((s) => s.date >= today && s.date <= keyOf(windowEnd))
      .map((s) => ({ capacity: Number(s.capacity) || 0, booked: Number(s.booked) || 0 })),
  );

  const occupancyCapacity = occupancySchedules.reduce((sum, s) => sum + s.capacity, 0);
  const occupancyBooked = occupancySchedules.reduce((sum, s) => sum + s.booked, 0);

  return {
    todayBookings: core.bookings.filter((b) => keyOf(b.createdAt) === today).length,
    newRequests: core.bookings.filter((b) => b.status === 'pending').length,
    customers: core.users.filter((u) => !['admin', 'super_admin'].includes(String(u.role ?? ''))).length,
    upcomingTrips: upcomingSchedules.length,
    activeGroups: core.groups.filter((g) => g.active !== false).length,
    monthRevenue: current?.revenue ?? 0,
    totalRevenue: revenue,
    monthBookings: current?.bookings ?? 0,
    pendingPayments,
    unpaidAmount,
    pendingReviews: core.reviews.filter((r) => r.approved !== true && r.status !== 'approved').length,
    occupancy: percent(occupancyBooked, occupancyCapacity),
    avgBooking: counts ? Math.round(totalValue / counts) : 0,
    conversion: percent(conversionConfirmed, conversionBase),
    travellers,
  };
}

function computeGrowth(monthly: MonthlyPoint[]): Growth {
  const current = monthly[monthly.length - 1];
  const previous = monthly[monthly.length - 2];
  const delta = (curr: number, prev: number) => {
    if (!prev) return curr ? 100 : 0;
    return Math.round(((curr - prev) / prev) * 100);
  };
  return {
    bookings: delta(current?.bookings ?? 0, previous?.bookings ?? 0),
    revenue: delta(current?.revenue ?? 0, previous?.revenue ?? 0),
    customers: delta(current?.customers ?? 0, previous?.customers ?? 0),
  };
}

function computeStatuses(core: Core): StatusSlice[] {
  const counts = new Map<string, number>();
  for (const b of core.bookings) counts.set(b.status, (counts.get(b.status) ?? 0) + 1);
  return STATUS_ORDER.filter((status) => (counts.get(status) ?? 0) > 0).map((status) => ({
    status,
    label: bookingStatusLabel[status],
    count: counts.get(status) ?? 0,
  }));
}

function computeUpcoming(core: Core): UpcomingDeparture[] {
  const today = keyOf(new Date());
  const items: UpcomingDeparture[] = [];
  for (const trip of core.trips) {
    for (const schedule of trip.schedules) {
      if (!schedule.date || schedule.date < today) continue;
      const capacity = Number(schedule.capacity) || 0;
      const booked = Number(schedule.booked) || 0;
      items.push({
        key: `${trip.id}-${schedule.id}`,
        tripId: trip.id,
        slug: trip.slug,
        title: trip.title,
        date: schedule.date,
        departureTime: schedule.departureTime ?? '',
        capacity,
        booked,
        seatsLeft: Math.max(0, capacity - booked),
        price: trip.adultPrice ?? 0,
        art: trip.art ?? 'mosque',
      });
    }
  }
  return items.sort((a, b) => `${a.date}${a.departureTime}`.localeCompare(`${b.date}${b.departureTime}`)).slice(0, 6);
}

function computeTopTrips(core: Core): TopTrip[] {
  const grouped = new Map<string, { bookings: number; revenue: number }>();
  for (const b of core.bookings) {
    if (CLOSED_STATUS.has(b.status)) continue;
    const current = grouped.get(b.tripId) ?? { bookings: 0, revenue: 0 };
    current.bookings += 1;
    current.revenue += b.total;
    grouped.set(b.tripId, current);
  }
  return core.trips
    .map((trip) => {
      const stats = grouped.get(trip.id) ?? { bookings: 0, revenue: 0 };
      const capacity = trip.schedules.reduce((sum, s) => sum + (Number(s.capacity) || 0), 0);
      const booked = trip.schedules.reduce((sum, s) => sum + (Number(s.booked) || 0), 0);
      return {
        id: trip.id,
        slug: trip.slug,
        title: trip.title,
        bookings: stats.bookings,
        revenue: stats.revenue,
        rating: Number(trip.rating) || 0,
        occupancy: percent(booked, capacity),
        capacity,
        booked,
      };
    })
    .sort((a, b) => b.bookings - a.bookings || b.revenue - a.revenue)
    .slice(0, 6);
}

function computeCountries(core: Core): CountrySlice[] {
  const map = new Map<string, number>();
  for (const b of core.bookings) {
    if (!b.country) continue;
    map.set(b.country, (map.get(b.country) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function computePaymentMethods(core: Core): PaymentMethodSlice[] {
  const map = new Map<string, { count: number; amount: number }>();
  for (const b of core.bookings) {
    if (!isCountable(b)) continue;
    const current = map.get(b.paymentMethod) ?? { count: 0, amount: 0 };
    current.count += 1;
    current.amount += b.total;
    map.set(b.paymentMethod, current);
  }
  return [...map.entries()]
    .map(([method, value]) => ({
      method,
      label: paymentMethodLabel[method as keyof typeof paymentMethodLabel] ?? method,
      ...value,
    }))
    .sort((a, b) => b.count - a.count);
}

function computeActivity(core: Core): ActivityItem[] {
  const tripTitle = new Map(core.trips.map((t) => [t.id, t.title]));
  const items: ActivityItem[] = [];

  for (const b of core.bookings) {
    if (!b.createdAt) continue;
    items.push({
      id: `b-${b.id}`,
      kind: 'booking',
      title: b.status === 'pending' ? 'طلب حجز جديد' : `حجز ${bookingStatusLabel[b.status]}`,
      detail: `${b.customerName}${b.country ? ` · ${b.country}` : ''} — ${tripTitle.get(b.tripId) ?? 'رحلة'}`,
      at: b.createdAt,
    });
  }
  for (const u of core.users) {
    const role = String(u.role ?? 'customer');
    if (role === 'admin' || role === 'super_admin') continue;
    const at = String(u.createdAt ?? '');
    if (!at) continue;
    items.push({
      id: `u-${u.id}`,
      kind: 'customer',
      title: 'عميل جديد',
      detail: `${String(u.name ?? 'زائر')}${u.nationality ? ` · ${String(u.nationality)}` : ''}`,
      at,
    });
  }
  for (const r of core.reviews) {
    const at = String(r.createdAt ?? r.updatedAt ?? '');
    if (!at) continue;
    items.push({
      id: `r-${r.id}`,
      kind: 'review',
      title: 'تقييم جديد',
      detail: `${String(r.name ?? r.author ?? 'زائر')} · ${Number(r.rating) || 0}/5${r.approved === true || r.status === 'approved' ? '' : ' (بانتظار المراجعة)'}`,
      at,
    });
  }
  for (const p of core.payments) {
    const at = String(p.createdAt ?? p.updatedAt ?? '');
    if (!at) continue;
    items.push({
      id: `p-${p.id}`,
      kind: 'payment',
      title: 'دفعة مسجلة',
      detail: `${formatSAR(Number(p.amountSAR) || 0)}${p.status ? ` · ${String(p.status)}` : ''}`,
      at,
    });
  }

  return items
    .filter((item) => toDate(item.at))
    .sort((a, b) => (toDate(b.at)?.getTime() ?? 0) - (toDate(a.at)?.getTime() ?? 0))
    .slice(0, 12);
}

function computeTasks(core: Core, stats: DashboardStats, upcoming: UpcomingDeparture[], monthly: MonthlyPoint[]): AdminTask[] {
  const tasks: AdminTask[] = [];
  const today = keyOf(new Date());

  if (stats.newRequests > 0) {
    tasks.push({
      id: 'pending-bookings',
      title: 'طلبات بانتظار التأكيد',
      detail: `${formatInt(stats.newRequests)} طلب يحتاج مراجعة سريعة`,
      href: '/bookings?status=pending',
      tone: 'danger',
      count: stats.newRequests,
    });
  }

  const soon = upcoming.filter((u) => {
    const days = Math.round(((toDate(u.date)?.getTime() ?? 0) - (toDate(today)?.getTime() ?? 0)) / 86_400_000);
    return days >= 0 && days <= 3 && u.seatsLeft > 0;
  });
  if (soon.length > 0) {
    tasks.push({
      id: 'soon-departures',
      title: 'رحلات قريبة بمقاعد متاحة',
      detail: soon.map((s) => s.title).slice(0, 2).join('، '),
      href: '/calendar',
      tone: 'warn',
      count: soon.length,
    });
  }

  if (stats.unpaidAmount > 0) {
    tasks.push({
      id: 'unpaid',
      title: 'مبالغ غير محصّلة',
      detail: `${formatSAR(stats.unpaidAmount)} متبقية على ${formatInt(stats.pendingPayments)} حجز`,
      href: '/bookings',
      tone: 'warn',
      count: stats.pendingPayments,
    });
  }

  if (stats.pendingReviews > 0) {
    tasks.push({
      id: 'reviews',
      title: 'تقييمات بانتظار النشر',
      detail: `${formatInt(stats.pendingReviews)} تقييم من الزوار`,
      href: '/trip-media',
      tone: 'info',
      count: stats.pendingReviews,
    });
  }

  const now = new Date();
  const activeOffers = core.offers.filter((o) => {
    const starts = String(o.startsAt ?? '');
    const ends = String(o.endsAt ?? '');
    const todayKey = keyOf(now);
    return (!starts || starts <= todayKey) && (!ends || ends >= todayKey);
  });
  if (activeOffers.length > 0) {
    tasks.push({
      id: 'offers',
      title: 'عروض سارية الآن',
      detail: activeOffers.map((o) => String(o.title ?? '')).filter(Boolean).slice(0, 2).join('، '),
      href: '/offers',
      tone: 'info',
      count: activeOffers.length,
    });
  }

  const closedTrips = core.trips.filter((t) => t.isBookingOpen === false);
  if (closedTrips.length > 0) {
    tasks.push({
      id: 'closed-trips',
      title: 'رحلات مغلقة للحجز',
      detail: closedTrips.map((t) => t.title).slice(0, 2).join('، '),
      href: '/trips',
      tone: 'info',
      count: closedTrips.length,
    });
  }

  const lastMonth = monthly[monthly.length - 2];
  const current = monthly[monthly.length - 1];
  if (lastMonth && current && current.bookings < lastMonth.bookings) {
    tasks.push({
      id: 'soft-month',
      title: 'الحجوزات أقل من الشهر الماضي',
      detail: `${formatInt(current.bookings)} مقابل ${formatInt(lastMonth.bookings)} حجز`,
      href: '/reports',
      tone: 'warn',
    });
  }

  if (!tasks.length) {
    tasks.push({
      id: 'all-clear',
      title: 'كل شيء تحت السيطرة',
      detail: 'لا توجد مهام عاجلة الآن — وقت مناسب لتجهيز محتوى جديد.',
      href: '/trip-media',
      tone: 'success',
    });
  }

  return tasks.slice(0, 5);
}

function dateLabels(now: Date): { dateLabel: string; hijriLabel: string } {
  let dateLabel = '';
  let hijriLabel = '';
  try {
    dateLabel = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Riyadh',
    }).format(now);
  } catch {
    dateLabel = '';
  }
  try {
    hijriLabel = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Riyadh',
    }).format(now);
  } catch {
    hijriLabel = '';
  }
  return { dateLabel, hijriLabel };
}

function latestBookings(core: Core): LatestBooking[] {
  const tripTitle = new Map(core.trips.map((t) => [t.id, t.title]));
  return [...core.bookings]
    .filter((b) => toDate(b.createdAt))
    .sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0))
    .slice(0, 6)
    .map((b) => ({
      id: b.id,
      code: b.code,
      customerName: b.customerName,
      country: b.country,
      status: b.status,
      total: b.total,
      createdAt: b.createdAt,
      tripTitle: tripTitle.get(b.tripId) ?? '—',
    }));
}

export async function getDashboardData(): Promise<DashboardData> {
  const core = await loadCore();
  const now = new Date();
  const monthly = computeMonthly(core);
  const stats = computeStats(core, monthly);
  const upcoming = computeUpcoming(core);
  const { dateLabel, hijriLabel } = dateLabels(now);
  return {
    generatedAt: now.toISOString(),
    dateLabel,
    hijriLabel,
    stats,
    growth: computeGrowth(monthly),
    monthly,
    statuses: computeStatuses(core),
    upcoming,
    topTrips: computeTopTrips(core),
    activity: computeActivity(core),
    latestBookings: latestBookings(core),
    countries: computeCountries(core),
    paymentMethods: computePaymentMethods(core),
    tasks: computeTasks(core, stats, upcoming, monthly),
  };
}

export async function getReportsData(): Promise<ReportsData> {
  const core = await loadCore();
  const now = new Date();
  const monthly = computeMonthly(core);
  const stats = computeStats(core, monthly);

  const grouped = new Map<string, { bookings: number; revenue: number }>();
  for (const b of core.bookings) {
    if (CLOSED_STATUS.has(b.status)) continue;
    const current = grouped.get(b.tripId) ?? { bookings: 0, revenue: 0 };
    current.bookings += 1;
    current.revenue += b.total;
    grouped.set(b.tripId, current);
  }

  const trips: ReportTrip[] = core.trips
    .map((trip) => {
      const statsForTrip = grouped.get(trip.id) ?? { bookings: 0, revenue: 0 };
      const capacity = trip.schedules.reduce((sum, s) => sum + (Number(s.capacity) || 0), 0);
      const booked = trip.schedules.reduce((sum, s) => sum + (Number(s.booked) || 0), 0);
      return {
        id: trip.id,
        slug: trip.slug,
        title: trip.title,
        bookings: statsForTrip.bookings,
        revenue: statsForTrip.revenue,
        rating: Number(trip.rating) || 0,
        occupancy: percent(booked, capacity),
        capacity,
        booked,
        schedules: trip.schedules.length,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.bookings - a.bookings);

  const { dateLabel, hijriLabel } = dateLabels(now);
  return {
    generatedAt: now.toISOString(),
    dateLabel,
    hijriLabel,
    stats,
    growth: computeGrowth(monthly),
    monthly,
    statuses: computeStatuses(core),
    countries: computeCountries(core),
    paymentMethods: computePaymentMethods(core),
    trips,
    activity: computeActivity(core).slice(0, 8),
  };
}

export async function getShellData(): Promise<{ counts: ShellCounts; notifications: ShellNotification[] }> {
  const [bookings, reviews, notifications] = await Promise.all([getBookings(), getReviews(), getNotifications()]);
  const sorted = [...notifications]
    .sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0))
    .slice(0, 6)
    .map((n) => ({
      id: n.id,
      title: String(n.title ?? 'إشعار'),
      body: String(n.message ?? n.body ?? ''),
      read: n.read === true,
      createdAt: String(n.createdAt ?? ''),
    }));
  return {
    counts: {
      bookingsPending: bookings.filter((b) => b.status === 'pending').length,
      reviewsPending: reviews.filter((r) => r.approved !== true && r.status !== 'approved').length,
      notificationsUnread: notifications.filter((n) => n.read !== true).length,
    },
    notifications: sorted,
  };
}

/** Used by the dashboard for a tiny occupancy hint without another roundtrip. */
export function monthKeyNow(): string {
  return monthKey(new Date());
}
