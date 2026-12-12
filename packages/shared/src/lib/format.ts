import type { BookingStatus, GroupJoinMode, PaymentMethod, SAR, TripType } from '../types';

const LOCALE = 'ar-SA-u-nu-latn';

export function formatPrice(amount: SAR): string {
  return `${new Intl.NumberFormat(LOCALE).format(amount)} ر.س`;
}

export function formatDate(iso: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Riyadh',
    ...options,
  }).format(new Date(`${iso}T12:00:00+03:00`));
}

export function formatShortDate(iso: string): string {
  return formatDate(iso, { weekday: undefined });
}

export const tripTypeLabel: Record<TripType, string> = {
  group: 'رحلة جماعية',
  private: 'رحلة خاصة',
  family: 'رحلة عائلية',
  women: 'رحلة السيدات',
  vip: 'رحلة VIP',
  historical: 'رحلة تاريخية',
  custom: 'رحلة حسب الطلب',
  external: 'رحلة خارج المدينة',
};

export const bookingStatusLabel: Record<BookingStatus, string> = {
  pending: 'في انتظار المراجعة',
  confirmed: 'مؤكد',
  waiting_list: 'قائمة الانتظار',
  in_progress: 'الرحلة جارية',
  completed: 'مكتملة',
  cancelled: 'ملغي',
  rejected: 'مرفوض',
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  on_meeting: 'الدفع عند التجمع',
  deposit: 'دفع عربون',
  bank_transfer: 'تحويل بنكي',
};

export const groupJoinModeLabel: Record<GroupJoinMode, string> = {
  public: 'جروب عام',
  approval: 'بموافقة مروة',
  'trip-members': 'للمشتركين في الرحلة',
  announcement: 'إعلانات فقط',
};
