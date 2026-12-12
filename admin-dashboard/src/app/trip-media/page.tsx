import type { Metadata } from 'next';
import { MediaStudio } from '@/components/MediaStudio';
import { getTrips } from '@/services/admin';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'استوديو المحتوى' };

export default async function TripMediaPage() {
  const trips = await getTrips();
  return <MediaStudio trips={trips.map((trip) => ({ slug: trip.slug, title: trip.title }))} />;
}
