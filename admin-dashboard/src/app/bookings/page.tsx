import type { Metadata } from 'next';
import { bookingStatusLabel, type BookingStatus } from '@taybah/shared';
import { BookingsTable } from '@/components/BookingsTable';
import { PageTitle } from '@/components/PageTitle';
import { getBookings, getTrips } from '@/services/admin';

export const metadata: Metadata = { title: 'الحجوزات' };

interface Props {
  searchParams: Promise<{ status?: string; q?: string }>;
}

export default async function BookingsPage({ searchParams }: Props) {
  const { status, q } = await searchParams;
  const [bookings, trips] = await Promise.all([getBookings(), getTrips()]);
  const tripTitles = Object.fromEntries(trips.map((t) => [t.id, t.title]));
  const schedules = trips.flatMap((trip) =>
    (trip.schedules ?? []).map((schedule) => ({
      id: schedule.id,
      tripId: trip.id,
      date: schedule.date,
      departureTime: schedule.departureTime,
      capacity: schedule.capacity,
      booked: schedule.booked,
    })),
  );
  const initialStatus = status && status in bookingStatusLabel ? (status as BookingStatus) : undefined;

  return (
    <>
      <PageTitle
        title="الحجوزات"
        subtitle="راجعي الطلبات الجديدة، أكّديها، وتابعي المدفوعات. كل إجراء يُسجَّل ويُشعر العميل تلقائيًا."
        action={<span className="hidden text-[0.7rem] text-ink-soft sm:block">افتحي أي حجز لطباعة القسيمة أو إرسال واتساب</span>}
      />
      <BookingsTable bookings={bookings} tripTitles={tripTitles} schedules={schedules} initialStatus={initialStatus} initialQuery={q ?? ''} />
    </>
  );
}
