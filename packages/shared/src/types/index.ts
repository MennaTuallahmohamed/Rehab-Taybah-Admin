/**
 * Domain types shared by the website and Marwa's admin dashboard.
 * They mirror the Django REST API resources (see documentation/api.md),
 * so swapping mock data for real API calls does not touch the UI.
 */

export type ID = string;
/** ISO date, e.g. "2026-12-18". */
export type ISODate = string;
/** Amount in Saudi riyals. */
export type SAR = number;

export interface Category {
  id: ID;
  slug: string;
  name: string;
  description: string;
  order: number;
  isActive: boolean;
}

export type Suitability = 'elderly' | 'families' | 'women' | 'wheelchair';

export interface Place {
  id: ID;
  slug: string;
  name: string;
  nameEn: string;
  summary: string;
  history: string;
  /** A short authenticated narration shown on the place page, with its source. */
  quote?: { text: string; source: string };
  categoryId: ID;
  /** Which section of the ziyarat guide the place belongs to. */
  group: PlaceGroup;
  /** Coordinates when verified; otherwise maps search by name is used. */
  location?: { lat: number; lng: number };
  /** Shown in the home page scenes (the original five places). */
  featured?: boolean;
  /** False for places that are references rather than open visits. */
  bookable?: boolean;
  visitInfo: string;
  suitability: Suitability[];
  audioGuideMinutes?: number;
  /** Illustration used until Marwa uploads real photos. */
  art: PlaceArt;
}

export type PlaceGroup = 'mosque' | 'sira' | 'well' | 'landmark' | 'museum';

export type PlaceArt = 'mosque' | 'mountain' | 'qibla' | 'arches' | 'museum' | 'palms';

export type TripType =
  | 'group'
  | 'private'
  | 'family'
  | 'women'
  | 'vip'
  | 'historical'
  | 'custom'
  | 'external';

export interface ItineraryStep {
  time: string;
  title: string;
}

export interface TripSchedule {
  id: ID;
  date: ISODate;
  departureTime: string;
  capacity: number;
  booked: number;
}

export interface Trip {
  id: ID;
  slug: string;
  title: string;
  type: TripType;
  categoryId: ID;
  placeIds: ID[];
  summary: string;
  durationHours: number;
  adultPrice: SAR;
  childPrice: SAR;
  meetingPoint: string;
  transport: string;
  services: string[];
  cancellationPolicy: string;
  itinerary: ItineraryStep[];
  schedules: TripSchedule[];
  rating: number;
  reviewsCount: number;
  isBookingOpen: boolean;
  art: PlaceArt;
}

export type DiscountKind = 'percentage' | 'fixed';

export interface Offer {
  id: ID;
  title: string;
  tripId: ID;
  kind: DiscountKind;
  value: number;
  startsAt: ISODate;
  endsAt: ISODate;
  note: string;
}

export type GroupJoinMode = 'public' | 'approval' | 'trip-members' | 'announcement';

export interface Group {
  id: ID;
  name: string;
  description: string;
  membersCount: number;
  joinMode: GroupJoinMode;
  whatsappUrl?: string;
}

export interface Post {
  id: ID;
  author: string;
  body: string;
  audience: 'public' | 'group' | 'trip';
  publishedAt: string;
  likes: number;
  comments: number;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'waiting_list'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type PaymentMethod = 'on_meeting' | 'deposit' | 'bank_transfer';

export interface Booking {
  id: ID;
  code: string;
  customerName: string;
  phone: string;
  country: string;
  tripId: ID;
  scheduleId: ID;
  adults: number;
  children: number;
  paymentMethod: PaymentMethod;
  total: SAR;
  paid: SAR;
  status: BookingStatus;
  createdAt: string;
  notes?: string;
}

export interface BookingRequest {
  tripId: ID;
  scheduleId: ID;
  customerName: string;
  phone: string;
  country: string;
  adults: number;
  children: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface Review {
  id: ID;
  author: string;
  country: string;
  rating: number;
  body: string;
  tripId: ID;
}

export interface GuideTopic {
  id: ID;
  title: string;
  body: string;
}

export interface CustomTripOption {
  placeId: ID;
  estimatedPrice: SAR;
}

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

/** A place with verified coordinates (used by the map scenes). */
export type LocatedPlace = Place & { location: { lat: number; lng: number } };
