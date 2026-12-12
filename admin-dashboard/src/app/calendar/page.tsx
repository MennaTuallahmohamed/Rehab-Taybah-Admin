import type { Metadata } from 'next';
import { PageTitle } from '@/components/PageTitle';
import { TripCalendar } from '@/components/TripCalendar';
import { getTrips } from '@/services/admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'تقويم الرحلات' };

export default async function CalendarPage() {
  const trips = await getTrips();
  const now = new Date();
  return (
    <>
      <PageTitle title="تقويم الرحلات" subtitle="اضغطي على أي يوم لتري رحلاته والمقاعد المتبقية." />
      <TripCalendar trips={trips} year={now.getFullYear()} month={now.getMonth()} />
    </>
  );
}
