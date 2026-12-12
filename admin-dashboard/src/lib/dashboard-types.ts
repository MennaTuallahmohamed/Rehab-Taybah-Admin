/** Serializable shapes shared between the server analytics layer and client views. */

export interface MonthlyPoint {
  month: string;
  label: string;
  bookings: number;
  revenue: number;
  customers: number;
}

export interface StatusSlice {
  status: string;
  label: string;
  count: number;
}

export interface UpcomingDeparture {
  key: string;
  tripId: string;
  slug: string;
  title: string;
  date: string;
  departureTime: string;
  capacity: number;
  booked: number;
  seatsLeft: number;
  price: number;
  art: string;
}

export interface TopTrip {
  id: string;
  slug: string;
  title: string;
  bookings: number;
  revenue: number;
  rating: number;
  occupancy: number;
  capacity: number;
  booked: number;
}

export interface ActivityItem {
  id: string;
  kind: 'booking' | 'payment' | 'customer' | 'review' | 'system';
  title: string;
  detail: string;
  at: string;
}

export interface AdminTask {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: 'danger' | 'warn' | 'info' | 'success';
  count?: number;
}

export interface LatestBooking {
  id: string;
  code: string;
  customerName: string;
  country: string;
  status: string;
  total: number;
  createdAt: string;
  tripTitle: string;
}

export interface CountrySlice {
  country: string;
  count: number;
}

export interface PaymentMethodSlice {
  method: string;
  label: string;
  count: number;
  amount: number;
}

export interface DashboardStats {
  todayBookings: number;
  newRequests: number;
  customers: number;
  upcomingTrips: number;
  activeGroups: number;
  monthRevenue: number;
  totalRevenue: number;
  monthBookings: number;
  pendingPayments: number;
  unpaidAmount: number;
  pendingReviews: number;
  occupancy: number;
  avgBooking: number;
  conversion: number;
  travellers: number;
}

export interface Growth {
  bookings: number;
  revenue: number;
  customers: number;
}

export interface DashboardData {
  generatedAt: string;
  dateLabel: string;
  hijriLabel: string;
  stats: DashboardStats;
  growth: Growth;
  monthly: MonthlyPoint[];
  statuses: StatusSlice[];
  upcoming: UpcomingDeparture[];
  topTrips: TopTrip[];
  activity: ActivityItem[];
  latestBookings: LatestBooking[];
  countries: CountrySlice[];
  paymentMethods: PaymentMethodSlice[];
  tasks: AdminTask[];
}

export interface ReportTrip {
  id: string;
  slug: string;
  title: string;
  bookings: number;
  revenue: number;
  rating: number;
  occupancy: number;
  capacity: number;
  booked: number;
  schedules: number;
}

export interface ReportsData {
  generatedAt: string;
  dateLabel: string;
  hijriLabel: string;
  stats: DashboardStats;
  growth: Growth;
  monthly: MonthlyPoint[];
  statuses: StatusSlice[];
  countries: CountrySlice[];
  paymentMethods: PaymentMethodSlice[];
  trips: ReportTrip[];
  activity: ActivityItem[];
}

export interface ShellCounts {
  bookingsPending: number;
  reviewsPending: number;
  notificationsUnread: number;
}

export interface ShellNotification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}
