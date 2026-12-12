import { type Booking, type Trip, type TripSchedule } from '@taybah/shared';
import { adminDb } from '@/lib/firebase/server';
import { authorized } from '@/lib/guard';
import { toDate } from '@/lib/utils';

export type Row = Record<string, unknown> & { id: string };

export type BookingStatus = Booking['status'];

export interface AdminBooking extends Booking {
  email: string;
  adminNote: string;
  customerMessage: string;
  paymentStatus: string;
  rawStatus: string;
}

export interface LookupOption {
  value: string;
  label: string;
  hint?: string;
}

const num = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const str = (value: unknown): string => (typeof value === 'string' ? value : value === null || value === undefined ? '' : String(value));

const dateText = (value: unknown): string => {
  const d = toDate(value);
  return d ? d.toISOString() : str(value);
};

const BOOKING_STATUSES = new Set(['pending', 'confirmed', 'waiting_list', 'in_progress', 'completed', 'cancelled', 'rejected']);
const PAYMENT_METHODS = new Set(['on_meeting', 'deposit', 'bank_transfer']);

function normalizeStatus(value: string): BookingStatus {
  if (value === 'reschedule_requested') return 'pending';
  return BOOKING_STATUSES.has(value) ? (value as BookingStatus) : 'pending';
}

/** Reads a collection, returning [] when Firebase is unreachable so pages can still render. */
export async function getCollectionRows(collection: string): Promise<Row[]> {
  if (!(await authorized())) return [];
  try {
    const snap = await adminDb.collection(collection).get();
    return snap.docs.map((doc) => ({ ...(doc.data() as Record<string, unknown>), id: doc.id }));
  } catch {
    return [];
  }
}

export async function getTrips(): Promise<Trip[]> {
  const rows = await getCollectionRows('trips');
  return rows.map(
    (row) =>
      ({
        ...row,
        placeIds: Array.isArray(row.placeIds) ? row.placeIds : [],
        services: Array.isArray(row.services) ? row.services : [],
        itinerary: Array.isArray(row.itinerary) ? row.itinerary : [],
        schedules: Array.isArray(row.schedules) ? (row.schedules as TripSchedule[]) : [],
        rating: num(row.rating),
        reviewsCount: num(row.reviewsCount),
        adultPrice: num(row.adultPrice),
        childPrice: num(row.childPrice),
        isBookingOpen: row.isBookingOpen === true,
      }) as unknown as Trip,
  );
}

export async function getBookings(): Promise<AdminBooking[]> {
  const [rows, trips] = await Promise.all([getCollectionRows('bookings'), getTrips()]);
  const bySlug = new Map(trips.map((trip) => [trip.slug, trip]));
  return rows.map((row) => {
    const total = num(row.total ?? row.totalSAR ?? row.totalPrice);
    const paymentStatus = str(row.paymentStatus);
    const paid = num(row.paid ?? (paymentStatus === 'paid' ? total : 0));
    const rawStatus = str(row.status) || 'pending';
    const paymentMethod = str(row.paymentMethod);
    const tripId = str(row.tripId) || bySlug.get(str(row.slug))?.id || '';
    return {
      id: row.id,
      code: str(row.code || row.bookingCode || row.id),
      customerName: str(row.customerName || row.visitorName || row.name) || 'زائر',
      phone: str(row.phone),
      country: str(row.country || row.nationality),
      email: str(row.email),
      tripId,
      scheduleId: str(row.scheduleId),
      adults: num(row.adults),
      children: num(row.children),
      paymentMethod: (PAYMENT_METHODS.has(paymentMethod) ? paymentMethod : 'on_meeting') as Booking['paymentMethod'],
      total,
      paid,
      status: normalizeStatus(rawStatus),
      rawStatus,
      createdAt: dateText(row.createdAt || row.updatedAt),
      notes: str(row.notes || row.customerMessage),
      adminNote: str(row.adminNote),
      customerMessage: str(row.customerMessage),
      paymentStatus,
    };
  });
}

export async function getPayments(): Promise<Row[]> {
  return getCollectionRows('payments');
}

export async function getUsers(): Promise<Row[]> {
  return getCollectionRows('users');
}

export async function getGroups(): Promise<Row[]> {
  return getCollectionRows('groups');
}

export async function getReviews(): Promise<Row[]> {
  return getCollectionRows('reviews');
}

export async function getOffers(): Promise<Row[]> {
  return getCollectionRows('offers');
}

export async function getCategories(): Promise<Row[]> {
  return getCollectionRows('categories');
}

export async function getPlaces(): Promise<Row[]> {
  return getCollectionRows('places');
}

export async function getNotifications(): Promise<Row[]> {
  return getCollectionRows('notifications');
}

export async function getLookups(): Promise<{ trips: LookupOption[]; categories: LookupOption[]; places: LookupOption[] }> {
  const [trips, categories, places] = await Promise.all([getCollectionRows('trips'), getCollectionRows('categories'), getCollectionRows('places')]);
  return {
    trips: trips.map((row) => ({ value: row.id, label: str(row.title) || row.id, hint: str(row.slug) })),
    categories: categories.map((row) => ({ value: row.id, label: str(row.name) || row.id })),
    places: places.map((row) => ({ value: row.id, label: str(row.name) || row.id })),
  };
}

export { num as toNumber, str as toText };
