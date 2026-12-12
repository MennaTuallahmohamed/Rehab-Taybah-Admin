import type { IconName } from '@/components/ui/Icon';

export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'switch' | 'tags' | 'json' | 'image' | 'url';
export type ColumnKind = 'text' | 'number' | 'money' | 'date' | 'bool' | 'tags' | 'image' | 'badge' | 'rating';
export type LookupKey = 'trips' | 'categories' | 'places';

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type?: FieldType;
  options?: FieldOption[];
  lookup?: LookupKey;
  multiple?: boolean;
  required?: boolean;
  placeholder?: string;
  help?: string;
  span?: 1 | 2;
  defaultValue?: unknown;
}

export interface ColumnDef {
  key: string;
  label: string;
  kind?: ColumnKind;
  width?: string;
}

export interface ModuleDef {
  key: string;
  collection: string;
  title: string;
  subtitle: string;
  icon: IconName;
  singular: string;
  readOnly?: boolean;
  primary: string;
  secondary?: string[];
  searchKeys?: string[];
  fields: FieldDef[];
  columns: ColumnDef[];
  needsTrips?: boolean;
  needsCategories?: boolean;
  needsPlaces?: boolean;
}

const TRIP_TYPES: FieldOption[] = [
  { value: 'group', label: 'رحلة جماعية' },
  { value: 'private', label: 'رحلة خاصة' },
  { value: 'family', label: 'رحلة عائلية' },
  { value: 'women', label: 'رحلة السيدات' },
  { value: 'vip', label: 'رحلة VIP' },
  { value: 'historical', label: 'رحلة تاريخية' },
  { value: 'custom', label: 'رحلة حسب الطلب' },
  { value: 'external', label: 'رحلة خارج المدينة' },
];

const PLACE_GROUPS: FieldOption[] = [
  { value: 'mosque', label: 'مسجد' },
  { value: 'sira', label: 'معالم السيرة' },
  { value: 'well', label: 'آبار' },
  { value: 'landmark', label: 'معالم' },
  { value: 'museum', label: 'متاحف' },
];

const ART_OPTIONS: FieldOption[] = [
  { value: 'mosque', label: 'مسجد' },
  { value: 'mountain', label: 'جبل' },
  { value: 'qibla', label: 'قبلة' },
  { value: 'arches', label: 'أقواس' },
  { value: 'museum', label: 'متحف' },
  { value: 'palms', label: 'نخيل' },
];

const JOIN_MODES: FieldOption[] = [
  { value: 'public', label: 'جروب عام' },
  { value: 'approval', label: 'بموافقة مروة' },
  { value: 'trip-members', label: 'للمشتركين في الرحلة' },
  { value: 'announcement', label: 'إعلانات فقط' },
];

export const modules: Record<string, ModuleDef> = {
  customers: {
    key: 'customers',
    collection: 'users',
    title: 'العملاء',
    subtitle: 'كل من سجّل في المنصة أو حجز رحلة، مع بيانات التواصل والدولة.',
    icon: 'users',
    singular: 'عميل',
    readOnly: true,
    primary: 'name',
    secondary: ['email', 'phone', 'nationality'],
    searchKeys: ['name', 'email', 'phone', 'nationality', 'countryCode', 'role'],
    fields: [
      { key: 'name', label: 'الاسم', required: true },
      { key: 'email', label: 'البريد الإلكتروني', type: 'text' },
      { key: 'phone', label: 'الهاتف', type: 'text' },
      { key: 'countryCode', label: 'كود الدولة', type: 'text' },
      { key: 'nationality', label: 'الجنسية', type: 'text' },
      { key: 'role', label: 'الدور', type: 'text' },
    ],
    columns: [
      { key: 'name', label: 'العميل', kind: 'text' },
      { key: 'email', label: 'البريد', kind: 'text' },
      { key: 'phone', label: 'الهاتف', kind: 'text' },
      { key: 'nationality', label: 'الجنسية', kind: 'text' },
      { key: 'role', label: 'الدور', kind: 'badge' },
      { key: 'createdAt', label: 'تاريخ التسجيل', kind: 'date' },
    ],
    needsTrips: false,
  },
  places: {
    key: 'places',
    collection: 'places',
    title: 'المزارات',
    subtitle: 'دليل المزارات الدينية والتاريخية: السيرة، الموقع، ومناسبته لكل زائر.',
    icon: 'map',
    singular: 'مزار',
    primary: 'name',
    secondary: ['nameEn', 'slug', 'summary'],
    searchKeys: ['name', 'nameEn', 'slug', 'summary', 'group', 'visitInfo'],
    fields: [
      { key: 'name', label: 'اسم المزار', required: true, placeholder: 'المسجد النبوي' },
      { key: 'nameEn', label: 'الاسم بالإنجليزية' },
      { key: 'slug', label: 'الرابط (slug)', placeholder: 'prophets-mosque' },
      { key: 'categoryId', label: 'القسم', lookup: 'categories', type: 'select' },
      { key: 'group', label: 'التصنيف', type: 'select', options: PLACE_GROUPS, defaultValue: 'mosque' },
      { key: 'art', label: 'الرسم التوضيحي', type: 'select', options: ART_OPTIONS, defaultValue: 'mosque' },
      { key: 'summary', label: 'نبذة مختصرة', type: 'textarea', span: 2 },
      { key: 'history', label: 'التاريخ والشرح', type: 'textarea', span: 2 },
      { key: 'visitInfo', label: 'معلومات الزيارة', type: 'textarea', span: 2 },
      { key: 'suitability', label: 'مناسب لـ', type: 'tags', placeholder: 'elderly, families, women, wheelchair', help: 'افصلي بين القيم بفاصلة' },
      { key: 'audioGuideMinutes', label: 'مدة الدليل الصوتي (دقيقة)', type: 'number', defaultValue: 0 },
      { key: 'bookable', label: 'قابل للحجز', type: 'switch', defaultValue: false },
      { key: 'featured', label: 'مميز في الرئيسية', type: 'switch', defaultValue: false },
      { key: 'location', label: 'الموقع الجغرافي', type: 'json', span: 2, help: 'مثال: {"lat": 24.46, "lng": 39.61}' },
    ],
    columns: [
      { key: 'name', label: 'المزار', kind: 'text' },
      { key: 'group', label: 'التصنيف', kind: 'badge' },
      { key: 'visitInfo', label: 'معلومات الزيارة', kind: 'text' },
      { key: 'bookable', label: 'قابل للحجز', kind: 'bool' },
      { key: 'featured', label: 'مميز', kind: 'bool' },
    ],
    needsCategories: true,
  },
  categories: {
    key: 'categories',
    collection: 'categories',
    title: 'الأقسام',
    subtitle: 'تنظيم المزارات والرحلات تحت أقسام واضحة للزائر.',
    icon: 'layers',
    singular: 'قسم',
    primary: 'name',
    secondary: ['description', 'slug'],
    searchKeys: ['name', 'slug', 'description'],
    fields: [
      { key: 'name', label: 'اسم القسم', required: true },
      { key: 'slug', label: 'الرابط (slug)' },
      { key: 'description', label: 'الوصف', type: 'textarea', span: 2 },
      { key: 'order', label: 'الترتيب', type: 'number', defaultValue: 0 },
      { key: 'isActive', label: 'مفعّل', type: 'switch', defaultValue: true },
    ],
    columns: [
      { key: 'name', label: 'القسم', kind: 'text' },
      { key: 'slug', label: 'الرابط', kind: 'text' },
      { key: 'order', label: 'الترتيب', kind: 'number' },
      { key: 'isActive', label: 'مفعّل', kind: 'bool' },
    ],
  },
  offers: {
    key: 'offers',
    collection: 'offers',
    title: 'العروض',
    subtitle: 'خصومات مرتبطة برحلات محددة وتظهر للزائر خلال فترة العرض.',
    icon: 'percent',
    singular: 'عرض',
    primary: 'title',
    secondary: ['note', 'startsAt', 'endsAt'],
    searchKeys: ['title', 'note', 'kind'],
    fields: [
      { key: 'title', label: 'عنوان العرض', required: true },
      { key: 'tripId', label: 'الرحلة', lookup: 'trips', type: 'select' },
      { key: 'kind', label: 'نوع الخصم', type: 'select', options: [{ value: 'percentage', label: 'نسبة مئوية' }, { value: 'fixed', label: 'مبلغ ثابت' }], defaultValue: 'percentage' },
      { key: 'value', label: 'قيمة الخصم', type: 'number', defaultValue: 0, required: true },
      { key: 'startsAt', label: 'يبدأ في', type: 'date' },
      { key: 'endsAt', label: 'ينتهي في', type: 'date' },
      { key: 'note', label: 'ملاحظة تظهر للزائر', type: 'textarea', span: 2 },
    ],
    columns: [
      { key: 'title', label: 'العرض', kind: 'text' },
      { key: 'kind', label: 'النوع', kind: 'badge' },
      { key: 'value', label: 'القيمة', kind: 'number' },
      { key: 'startsAt', label: 'من', kind: 'date' },
      { key: 'endsAt', label: 'إلى', kind: 'date' },
    ],
    needsTrips: true,
  },
  coupons: {
    key: 'coupons',
    collection: 'coupons',
    title: 'الكوبونات',
    subtitle: 'أكواد خصم سريعة يمكن مشاركتها مع العملاء.',
    icon: 'tags',
    singular: 'كوبون',
    primary: 'code',
    secondary: ['value'],
    searchKeys: ['code', 'value', 'active'],
    fields: [
      { key: 'code', label: 'كود الكوبون', required: true, placeholder: 'MADINAH10' },
      { key: 'value', label: 'قيمة الخصم', type: 'number', defaultValue: 0, required: true },
      { key: 'active', label: 'مفعّل', type: 'switch', defaultValue: true },
    ],
    columns: [
      { key: 'code', label: 'الكود', kind: 'text' },
      { key: 'value', label: 'القيمة', kind: 'number' },
      { key: 'active', label: 'الحالة', kind: 'bool' },
    ],
  },
  groups: {
    key: 'groups',
    collection: 'groups',
    title: 'الجروبات',
    subtitle: 'مجموعات التواصل حول الرحلات، مع رابط واتساب لكل جروب.',
    icon: 'group',
    singular: 'جروب',
    primary: 'name',
    secondary: ['description', 'whatsappUrl'],
    searchKeys: ['name', 'description', 'joinMode'],
    fields: [
      { key: 'name', label: 'اسم الجروب', required: true },
      { key: 'tripId', label: 'الرحلة المرتبطة', lookup: 'trips', type: 'select' },
      { key: 'description', label: 'الوصف', type: 'textarea', span: 2 },
      { key: 'membersCount', label: 'عدد الأعضاء', type: 'number', defaultValue: 0 },
      { key: 'joinMode', label: 'طريقة الانضمام', type: 'select', options: JOIN_MODES, defaultValue: 'approval' },
      { key: 'whatsappUrl', label: 'رابط واتساب', type: 'url', span: 2, placeholder: 'https://chat.whatsapp.com/...' },
      { key: 'active', label: 'الجروب نشط', type: 'switch', defaultValue: true },
    ],
    columns: [
      { key: 'name', label: 'الجروب', kind: 'text' },
      { key: 'joinMode', label: 'الانضمام', kind: 'badge' },
      { key: 'membersCount', label: 'الأعضاء', kind: 'number' },
      { key: 'active', label: 'نشط', kind: 'bool' },
    ],
    needsTrips: true,
  },
  posts: {
    key: 'posts',
    collection: 'posts',
    title: 'المنشورات',
    subtitle: 'رسائل مروة للزوار وأعضاء الجروبات.',
    icon: 'megaphone',
    singular: 'منشور',
    primary: 'author',
    secondary: ['body', 'publishedAt'],
    searchKeys: ['author', 'body', 'audience'],
    fields: [
      { key: 'author', label: 'الكاتبة', required: true, defaultValue: 'مروة' },
      { key: 'audience', label: 'الجمهور', type: 'select', options: [{ value: 'public', label: 'عام' }, { value: 'group', label: 'جروب' }, { value: 'trip', label: 'رحلة' }], defaultValue: 'public' },
      { key: 'body', label: 'نص المنشور', type: 'textarea', span: 2, required: true },
      { key: 'publishedAt', label: 'تاريخ النشر', type: 'datetime' },
      { key: 'likes', label: 'الإعجابات', type: 'number', defaultValue: 0 },
      { key: 'comments', label: 'التعليقات', type: 'number', defaultValue: 0 },
      { key: 'groupId', label: 'الجروب', type: 'text' },
    ],
    columns: [
      { key: 'author', label: 'الكاتبة', kind: 'text' },
      { key: 'body', label: 'المنشور', kind: 'text' },
      { key: 'audience', label: 'الجمهور', kind: 'badge' },
      { key: 'publishedAt', label: 'النشر', kind: 'date' },
      { key: 'likes', label: 'إعجابات', kind: 'number' },
    ],
  },
  payments: {
    key: 'payments',
    collection: 'payments',
    title: 'المدفوعات',
    subtitle: 'سجل المدفوعات المرتبطة بالحجوزات ومتابعة التحصيل.',
    icon: 'wallet',
    singular: 'دفعة',
    readOnly: true,
    primary: 'bookingId',
    secondary: ['status', 'amountSAR'],
    searchKeys: ['bookingId', 'status', 'amountSAR'],
    fields: [
      { key: 'bookingId', label: 'رقم الحجز' },
      { key: 'amountSAR', label: 'المبلغ', type: 'number' },
      { key: 'status', label: 'الحالة' },
      { key: 'createdAt', label: 'التاريخ', type: 'datetime' },
    ],
    columns: [
      { key: 'bookingId', label: 'الحجز', kind: 'text' },
      { key: 'amountSAR', label: 'المبلغ', kind: 'money' },
      { key: 'status', label: 'الحالة', kind: 'badge' },
      { key: 'createdAt', label: 'التاريخ', kind: 'date' },
    ],
  },
  notifications: {
    key: 'notifications',
    collection: 'notifications',
    title: 'الإشعارات',
    subtitle: 'إشعارات تصل للعملاء داخل الموقع، ويمكن إرسال تنبيه عام.',
    icon: 'bell',
    singular: 'إشعار',
    primary: 'title',
    secondary: ['message', 'body'],
    searchKeys: ['title', 'message', 'body', 'userId'],
    fields: [
      { key: 'title', label: 'عنوان الإشعار', required: true },
      { key: 'message', label: 'نص الإشعار', type: 'textarea', span: 2, required: true },
      { key: 'userId', label: 'معرّف العميل', help: 'اتركيه فارغًا لإشعار عام' },
      { key: 'createdAt', label: 'وقت الإرسال', type: 'datetime' },
      { key: 'read', label: 'مقروء', type: 'switch', defaultValue: false },
    ],
    columns: [
      { key: 'title', label: 'الإشعار', kind: 'text' },
      { key: 'message', label: 'النص', kind: 'text' },
      { key: 'userId', label: 'المستلم', kind: 'text' },
      { key: 'read', label: 'مقروء', kind: 'bool' },
      { key: 'createdAt', label: 'الوقت', kind: 'date' },
    ],
  },
  settings: {
    key: 'settings',
    collection: 'settings',
    title: 'الإعدادات',
    subtitle: 'بيانات الموقع العامة ورسالة تأكيد الحجز.',
    icon: 'settings',
    singular: 'إعداد',
    primary: 'name',
    secondary: ['currency', 'timezone', 'language'],
    searchKeys: ['name', 'currency', 'timezone', 'language', 'bookingConfirmationMessage'],
    fields: [
      { key: 'name', label: 'اسم الإعداد', required: true, defaultValue: 'site' },
      { key: 'currency', label: 'العملة', defaultValue: 'SAR' },
      { key: 'timezone', label: 'المنطقة الزمنية', defaultValue: 'Asia/Riyadh' },
      { key: 'language', label: 'اللغة', defaultValue: 'ar' },
      { key: 'bookingConfirmationMessage', label: 'رسالة تأكيد الحجز', type: 'textarea', span: 2 },
      { key: 'schemaVersion', label: 'إصدار المخطط', type: 'number', defaultValue: 1 },
    ],
    columns: [
      { key: 'name', label: 'الإعداد', kind: 'text' },
      { key: 'currency', label: 'العملة', kind: 'text' },
      { key: 'timezone', label: 'المنطقة الزمنية', kind: 'text' },
      { key: 'language', label: 'اللغة', kind: 'text' },
    ],
  },
  gallery: {
    key: 'gallery',
    collection: 'gallery',
    title: 'معرض الصور',
    subtitle: 'صور المزارات والرحلات التي تظهر في موقع الزوار.',
    icon: 'image',
    singular: 'صورة',
    primary: 'title',
    secondary: ['url', 'tripId', 'placeId'],
    searchKeys: ['title', 'description', 'tripId', 'placeId', 'type'],
    fields: [
      { key: 'title', label: 'عنوان الصورة', required: true },
      { key: 'url', label: 'رابط الصورة', type: 'image', span: 2, required: true, placeholder: 'https://... أو /madinah/1.webp' },
      { key: 'description', label: 'وصف مختصر', type: 'textarea', span: 2 },
      { key: 'tripId', label: 'الرحلة', lookup: 'trips', type: 'select' },
      { key: 'placeId', label: 'المزار', lookup: 'places', type: 'select' },
      { key: 'type', label: 'النوع', type: 'select', options: [{ value: 'photo', label: 'صورة' }, { value: 'video', label: 'فيديو' }], defaultValue: 'photo' },
    ],
    columns: [
      { key: 'url', label: 'الصورة', kind: 'image' },
      { key: 'title', label: 'العنوان', kind: 'text' },
      { key: 'tripId', label: 'الرحلة', kind: 'text' },
      { key: 'type', label: 'النوع', kind: 'badge' },
    ],
    needsTrips: true,
    needsPlaces: true,
  },
  faq: {
    key: 'faq',
    collection: 'faq',
    title: 'الأسئلة الشائعة',
    subtitle: 'أجوبة مروة على أكثر ما يسأل عنه الزوار.',
    icon: 'help',
    singular: 'سؤال',
    primary: 'question',
    secondary: ['answer'],
    searchKeys: ['question', 'answer'],
    fields: [
      { key: 'question', label: 'السؤال', required: true, span: 2 },
      { key: 'answer', label: 'الجواب', type: 'textarea', span: 2, required: true },
      { key: 'order', label: 'الترتيب', type: 'number', defaultValue: 0 },
      { key: 'category', label: 'التصنيف', type: 'text' },
    ],
    columns: [
      { key: 'question', label: 'السؤال', kind: 'text' },
      { key: 'answer', label: 'الجواب', kind: 'text' },
      { key: 'order', label: 'الترتيب', kind: 'number' },
    ],
  },
  trips: {
    key: 'trips',
    collection: 'trips',
    title: 'الرحلات',
    subtitle: 'قلب المنصة: الأسعار، المواعيد، المقاعد، والخدمات.',
    icon: 'route',
    singular: 'رحلة',
    primary: 'title',
    secondary: ['slug', 'summary'],
    searchKeys: ['title', 'slug', 'summary', 'type', 'meetingPoint', 'transport'],
    fields: [
      { key: 'title', label: 'عنوان الرحلة', required: true, span: 2 },
      { key: 'slug', label: 'الرابط (slug)', required: true, defaultValue: '' },
      { key: 'type', label: 'نوع الرحلة', type: 'select', options: TRIP_TYPES, defaultValue: 'group' },
      { key: 'categoryId', label: 'القسم', lookup: 'categories', type: 'select' },
      { key: 'art', label: 'الرسم التوضيحي', type: 'select', options: ART_OPTIONS, defaultValue: 'mosque' },
      { key: 'placeIds', label: 'المزارات', lookup: 'places', type: 'select', multiple: true, span: 2 },
      { key: 'summary', label: 'نبذة عن الرحلة', type: 'textarea', span: 2, required: true },
      { key: 'durationHours', label: 'المدة (ساعة)', type: 'number', defaultValue: 3 },
      { key: 'meetingPoint', label: 'نقطة التجمع' },
      { key: 'transport', label: 'وسيلة الانتقال' },
      { key: 'adultPrice', label: 'سعر الفرد', type: 'number', defaultValue: 0, required: true },
      { key: 'childPrice', label: 'سعر الطفل', type: 'number', defaultValue: 0, required: true },
      { key: 'rating', label: 'التقييم', type: 'number', defaultValue: 0 },
      { key: 'reviewsCount', label: 'عدد التقييمات', type: 'number', defaultValue: 0 },
      { key: 'services', label: 'الخدمات', type: 'tags', span: 2, placeholder: 'مرشد, ماء, نقل مكيف' },
      { key: 'cancellationPolicy', label: 'سياسة الإلغاء', type: 'textarea', span: 2 },
      { key: 'itinerary', label: 'برنامج الرحلة', type: 'json', span: 2, defaultValue: [], help: '[{"time":"16:00","title":"الانطلاق"}]' },
      { key: 'schedules', label: 'المواعيد والمقاعد', type: 'json', span: 2, defaultValue: [], help: '[{"id":"s1","date":"2026-12-20","departureTime":"16:00","capacity":20,"booked":0}]' },
      { key: 'isBookingOpen', label: 'الحجز مفتوح', type: 'switch', defaultValue: true, span: 2 },
    ],
    columns: [
      { key: 'title', label: 'الرحلة', kind: 'text' },
      { key: 'type', label: 'النوع', kind: 'badge' },
      { key: 'adultPrice', label: 'سعر الفرد', kind: 'money' },
      { key: 'rating', label: 'التقييم', kind: 'rating' },
      { key: 'isBookingOpen', label: 'الحجز', kind: 'bool' },
    ],
    needsCategories: true,
    needsPlaces: true,
  },
};

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  badge?: 'bookingsPending' | 'reviewsPending' | 'notificationsUnread';
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: 'نظرة عامة',
    items: [
      { href: '/', label: 'الرئيسية', icon: 'home' },
      { href: '/reports', label: 'التقارير', icon: 'chart' },
    ],
  },
  {
    label: 'الحجوزات والعملاء',
    items: [
      { href: '/bookings', label: 'الحجوزات', icon: 'ticket', badge: 'bookingsPending' },
      { href: '/customers', label: 'العملاء', icon: 'users' },
      { href: '/payments', label: 'المدفوعات', icon: 'wallet' },
      { href: '/groups', label: 'الجروبات', icon: 'group' },
    ],
  },
  {
    label: 'الرحلات والمحتوى',
    items: [
      { href: '/trips', label: 'الرحلات', icon: 'route' },
      { href: '/calendar', label: 'تقويم الرحلات', icon: 'calendar' },
      { href: '/places', label: 'المزارات', icon: 'map' },
      { href: '/categories', label: 'الأقسام', icon: 'layers' },
      { href: '/trip-media', label: 'صور وتقييمات الرحلات', icon: 'camera', badge: 'reviewsPending' },
      { href: '/gallery', label: 'معرض الصور', icon: 'image' },
    ],
  },
  {
    label: 'التسويق',
    items: [
      { href: '/offers', label: 'العروض', icon: 'percent' },
      { href: '/coupons', label: 'الكوبونات', icon: 'tags' },
      { href: '/posts', label: 'المنشورات', icon: 'megaphone' },
      { href: '/notifications', label: 'الإشعارات', icon: 'bell', badge: 'notificationsUnread' },
      { href: '/faq', label: 'الأسئلة الشائعة', icon: 'help' },
    ],
  },
  {
    label: 'النظام',
    items: [{ href: '/settings', label: 'الإعدادات', icon: 'settings' }],
  },
];

export const allNavItems = navGroups.flatMap((g) => g.items);
