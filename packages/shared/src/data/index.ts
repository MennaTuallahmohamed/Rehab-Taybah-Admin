/**
 * Sample data used until the Django API is connected.
 * Names, prices, dates and counts are illustrative only: Marwa sets the real ones.
 */
import type {
  Booking,
  Category,
  CustomTripOption,
  GuideTopic,
  Group,
  Offer,
  Place,
  Post,
  PrayerTimes,
  Review,
  Trip,
} from '../types';
import { guidePlaces } from './places';

export const categories: Category[] = [
  { id: 'c1', slug: 'madinah-ziyarat', name: 'مزارات المدينة', description: 'أشهر المساجد والمعالم في المدينة المنورة.', order: 1, isActive: true },
  { id: 'c2', slug: 'historical', name: 'الرحلات التاريخية', description: 'مواقع الغزوات والسيرة النبوية.', order: 2, isActive: true },
  { id: 'c3', slug: 'farms', name: 'المزارع والاستراحات', description: 'مزارع النخيل وضيافة أهل المدينة.', order: 3, isActive: true },
  { id: 'c4', slug: 'museums', name: 'المتاحف والمعارض', description: 'تاريخ المدينة وعمارتها.', order: 4, isActive: true },
];

export const places: Place[] = [
  {
    id: 'p1',
    slug: 'quba-mosque',
    group: 'mosque',
    featured: true,
    name: 'مسجد قباء',
    nameEn: 'Quba Mosque',
    summary: 'أول مسجد أُسّس في الإسلام، والصلاة فيه كأجر عمرة.',
    history:
      'أول مسجد أسّسه النبي ﷺ بعد الهجرة إلى المدينة، وكان ﷺ يأتيه كل سبت راكبًا وماشيًا فيصلي فيه ركعتين.',
    quote: {
      text: 'من تطهّر في بيته ثم أتى مسجد قباء فصلّى فيه صلاة، كان له كأجر عمرة',
      source: 'رواه ابن ماجه',
    },
    categoryId: 'c1',
    location: { lat: 24.4393, lng: 39.6174 },
    visitInfo: 'مفتوح طوال اليوم. يُفضّل الوضوء في البيت قبل الزيارة.',
    suitability: ['elderly', 'families', 'wheelchair'],
    audioGuideMinutes: 4,
    art: 'mosque',
  },
  {
    id: 'p2',
    slug: 'mount-uhud',
    group: 'sira',
    featured: true,
    name: 'جبل أحد',
    nameEn: 'Mount Uhud',
    summary: '«أُحُدٌ جبلٌ يحبنا ونحبه». وعنده شهداء الغزوة.',
    history:
      'شهد غزوة أحد في السنة الثالثة للهجرة، وعند سفحه مقبرة شهداء أحد وفيهم حمزة بن عبد المطلب رضي الله عنه.',
    quote: { text: 'أُحُدٌ جبلٌ يحبنا ونحبه', source: 'متفق عليه' },
    categoryId: 'c2',
    location: { lat: 24.5065, lng: 39.6122 },
    visitInfo: 'الزيارة الأنسب في الصباح الباكر أو قبل المغرب.',
    suitability: ['families'],
    audioGuideMinutes: 6,
    art: 'mountain',
  },
  {
    id: 'p3',
    slug: 'qiblatain-mosque',
    group: 'mosque',
    featured: true,
    name: 'مسجد القبلتين',
    nameEn: 'Masjid al-Qiblatayn',
    summary: 'شهد تحويل القبلة من بيت المقدس إلى الكعبة المشرفة.',
    history: 'في هذا المسجد نزل الأمر بتحويل القبلة إلى الكعبة المشرفة أثناء الصلاة.',
    categoryId: 'c1',
    location: { lat: 24.4842, lng: 39.5791 },
    visitInfo: 'مفتوح لأوقات الصلاة.',
    suitability: ['elderly', 'families'],
    art: 'qibla',
  },
  {
    id: 'p4',
    slug: 'seven-mosques',
    group: 'sira',
    featured: true,
    name: 'المساجد السبعة',
    nameEn: 'The Seven Mosques',
    summary: 'عند موضع غزوة الخندق، في سفح جبل سلع.',
    history: 'مجموعة مساجد صغيرة في موقع غزوة الخندق (الأحزاب) في السنة الخامسة للهجرة.',
    categoryId: 'c2',
    location: { lat: 24.4766, lng: 39.5986 },
    visitInfo: 'المكان مفتوح، ويحتاج مشيًا قصيرًا بين المساجد.',
    suitability: ['families'],
    art: 'arches',
  },
  {
    id: 'p5',
    slug: 'dar-al-madinah-museum',
    group: 'museum',
    featured: true,
    name: 'متحف دار المدينة',
    nameEn: 'Dar Al Madinah Museum',
    summary: 'تاريخ المدينة وعمارتها وحياة أهلها عبر العصور.',
    history: 'متحف يعرض تاريخ المدينة المنورة ومجسمات المسجد النبوي عبر مراحل توسعته.',
    categoryId: 'c4',
    location: { lat: 24.4519, lng: 39.6105 },
    visitInfo: 'تذاكر الدخول من المتحف. مناسب لكل الأعمار.',
    suitability: ['elderly', 'families', 'wheelchair'],
    art: 'museum',
  },
  ...guidePlaces,
];

export const trips: Trip[] = [
  {
    id: 't1',
    slug: 'madinah-ziyarat',
    title: 'رحلة في رحاب المدينة',
    type: 'group',
    categoryId: 'c1',
    placeIds: ['p1', 'p2', 'p3', 'p4'],
    summary: 'جولة صباحية هادئة على أهم مزارات المدينة مع شرح تاريخي لكل مزار.',
    durationHours: 4,
    adultPrice: 100,
    childPrice: 50,
    meetingPoint: 'البوابة 21، المسجد النبوي',
    transport: 'حافلة مكيفة',
    services: ['مواصلات مريحة', 'مرافقة وتنظيم من مروة', 'شرح مختصر لكل مزار', 'مياه وضيافة خفيفة'],
    cancellationPolicy: 'إلغاء مجاني حتى 24 ساعة قبل الرحلة.',
    itinerary: [
      { time: '8:00', title: 'التجمع والانطلاق' },
      { time: '8:30', title: 'زيارة مسجد قباء' },
      { time: '9:30', title: 'زيارة جبل أحد' },
      { time: '10:30', title: 'زيارة مسجد القبلتين' },
      { time: '11:15', title: 'زيارة المساجد السبعة' },
      { time: '12:00', title: 'العودة إلى مكان التجمع' },
    ],
    schedules: [
      { id: 's1', date: '2026-12-18', departureTime: '08:00', capacity: 25, booked: 17 },
      { id: 's2', date: '2026-12-25', departureTime: '08:00', capacity: 25, booked: 6 },
    ],
    rating: 4.9,
    reviewsCount: 326,
    isBookingOpen: true,
    art: 'mosque',
  },
  {
    id: 't2',
    slug: 'uhud-historical',
    title: 'جبل أحد وشهداء الغزوة',
    type: 'historical',
    categoryId: 'c2',
    placeIds: ['p2'],
    summary: 'نعيش أحداث غزوة أحد في مكانها: جبل الرماة ومقبرة الشهداء ومسجد سيد الشهداء.',
    durationHours: 3,
    adultPrice: 60,
    childPrice: 30,
    meetingPoint: 'البوابة 21، المسجد النبوي',
    transport: 'حافلة مكيفة',
    services: ['مواصلات', 'شرح تاريخي', 'مياه'],
    cancellationPolicy: 'إلغاء مجاني حتى 24 ساعة قبل الرحلة.',
    itinerary: [
      { time: '4:00', title: 'التجمع والانطلاق' },
      { time: '4:30', title: 'جبل الرماة' },
      { time: '5:00', title: 'مقبرة شهداء أحد' },
      { time: '5:40', title: 'صلاة المغرب في مسجد سيد الشهداء' },
      { time: '6:30', title: 'العودة' },
    ],
    schedules: [{ id: 's3', date: '2026-12-19', departureTime: '16:00', capacity: 30, booked: 30 }],
    rating: 4.8,
    reviewsCount: 140,
    isBookingOpen: true,
    art: 'mountain',
  },
  {
    id: 't3',
    slug: 'women-quba-farms',
    title: 'قباء ومزارع التمور',
    type: 'women',
    categoryId: 'c3',
    placeIds: ['p1'],
    summary: 'رحلة للسيدات: صلاة في مسجد قباء ثم ضيافة في مزرعة نخيل.',
    durationHours: 5,
    adultPrice: 85,
    childPrice: 40,
    meetingPoint: 'فندق الزائرة أو البوابة 25',
    transport: 'حافلة خاصة بالسيدات',
    services: ['مواصلات', 'ضيافة تمر وقهوة', 'مرافقة نسائية'],
    cancellationPolicy: 'إلغاء مجاني حتى 48 ساعة قبل الرحلة.',
    itinerary: [
      { time: '7:30', title: 'التجمع والانطلاق' },
      { time: '8:00', title: 'صلاة الضحى في مسجد قباء' },
      { time: '9:30', title: 'مزرعة نخيل وضيافة' },
      { time: '12:30', title: 'العودة' },
    ],
    schedules: [{ id: 's4', date: '2026-12-21', departureTime: '07:30', capacity: 20, booked: 8 }],
    rating: 5,
    reviewsCount: 64,
    isBookingOpen: true,
    art: 'palms',
  },
];

export const offers: Offer[] = [
  {
    id: 'o1',
    title: 'عرض مزارات المدينة',
    tripId: 't1',
    kind: 'percentage',
    value: 30,
    startsAt: '2026-12-01',
    endsAt: '2026-12-25',
    note: 'عرض لفترة محدودة أو حتى اكتمال المقاعد.',
  },
];

export const groups: Group[] = [
  { id: 'g1', name: 'جروب مزارات المدينة', description: 'كل جديد عن رحلات المدينة.', membersCount: 250, joinMode: 'public', whatsappUrl: 'https://chat.whatsapp.com/' },
  { id: 'g2', name: 'جروب رحلة الجمعة', description: 'للمشتركين في رحلة الجمعة 18 ديسمبر.', membersCount: 25, joinMode: 'trip-members' },
  { id: 'g3', name: 'جروب رحلات السيدات', description: 'رحلات ومواعيد خاصة بالسيدات.', membersCount: 120, joinMode: 'approval' },
  { id: 'g4', name: 'جروب عروض رمضان', description: 'عروض رمضان أول بأول.', membersCount: 320, joinMode: 'announcement' },
];

export const posts: Post[] = [
  {
    id: 'po1',
    author: 'مروة',
    body: 'السلام عليكم ورحمة الله وبركاته 💚\nبشرى جميلة لزوار المدينة المنورة، فتحنا الحجز لرحلة جديدة يوم الجمعة بإذن الله. ربنا يكتب لنا ولكم زيارة طيبة.',
    audience: 'public',
    publishedAt: '2026-12-11T10:00:00+03:00',
    likes: 124,
    comments: 18,
  },
];

export const reviews: Review[] = [
  { id: 'r1', author: 'أم عبد الرحمن', country: 'مصر', rating: 5, tripId: 't1', body: 'تنظيم ممتاز ومروة كانت تشرح لنا تاريخ كل مكان بهدوء وحب. أمي في السبعين وكانت مرتاحة طول الرحلة.' },
  { id: 'r2', author: 'محمد يوسف', country: 'الأردن', rating: 5, tripId: 't2', body: 'الحجز كان سهل جدًا والتذكرة وصلتني على الواتساب. أجمل لحظة كانت عند جبل أحد وقت الغروب.' },
  { id: 'r3', author: 'فاطمة الزهراء', country: 'المغرب', rating: 4, tripId: 't3', body: 'رحلة السيدات كانت مريحة ومنظمة، وجروب الرحلة سهّل علينا معرفة مكان التجمع والمواعيد.' },
];

export const customTripOptions: CustomTripOption[] = [
  { placeId: 'p1', estimatedPrice: 25 },
  { placeId: 'p2', estimatedPrice: 30 },
  { placeId: 'p3', estimatedPrice: 20 },
  { placeId: 'p4', estimatedPrice: 20 },
  { placeId: 'p5', estimatedPrice: 35 },
];

export const guideTopics: GuideTopic[] = [
  { id: 'gt1', title: 'آداب زيارة المدينة', body: 'استحضار النية، والسكينة، وخفض الصوت في المسجد النبوي، والإكثار من الصلاة على النبي ﷺ.' },
  { id: 'gt2', title: 'زيارة الروضة الشريفة', body: 'حجز موعد الروضة يتم عبر تطبيق «نسك» الرسمي فقط. منصتنا لا تُصدر تصاريح الروضة.' },
  { id: 'gt3', title: 'نصائح لكبار السن', body: 'اختر الرحلات الصباحية، واحمل الماء والدواء، واطلب كرسيًا متحركًا من بوابات المسجد عند الحاجة.' },
  { id: 'gt4', title: 'أرقام مهمة', body: 'الطوارئ 911. الهلال الأحمر 997. تواصل مع مروة على واتساب لأي استفسار عن رحلتك.' },
];

/** Approximate Umm al-Qura times for Madinah in mid-December; replace with a prayer-times API. */
export const prayerTimes: PrayerTimes = {
  fajr: '5:39',
  dhuhr: '12:15',
  asr: '3:12',
  maghrib: '5:37',
  isha: '7:07',
};

export const bookings: Booking[] = [
  { id: 'b1', code: 'TYB-2026-00125', customerName: 'أحمد محمد', phone: '+966500000001', country: 'مصر', tripId: 't1', scheduleId: 's1', adults: 2, children: 0, paymentMethod: 'on_meeting', total: 140, paid: 0, status: 'confirmed', createdAt: '2026-12-10T09:12:00+03:00' },
  { id: 'b2', code: 'TYB-2026-00126', customerName: 'سارة محمود', phone: '+966500000002', country: 'الأردن', tripId: 't1', scheduleId: 's1', adults: 3, children: 2, paymentMethod: 'deposit', total: 280, paid: 100, status: 'pending', createdAt: '2026-12-11T08:40:00+03:00' },
  { id: 'b3', code: 'TYB-2026-00127', customerName: 'علي حسن', phone: '+966500000003', country: 'باكستان', tripId: 't2', scheduleId: 's3', adults: 1, children: 0, paymentMethod: 'bank_transfer', total: 60, paid: 60, status: 'waiting_list', createdAt: '2026-12-11T10:05:00+03:00' },
  { id: 'b4', code: 'TYB-2026-00128', customerName: 'نور الهدى', phone: '+966500000004', country: 'إندونيسيا', tripId: 't3', scheduleId: 's4', adults: 2, children: 1, paymentMethod: 'deposit', total: 210, paid: 80, status: 'confirmed', createdAt: '2026-12-09T15:30:00+03:00' },
  { id: 'b5', code: 'TYB-2026-00129', customerName: 'يوسف إبراهيم', phone: '+966500000005', country: 'المغرب', tripId: 't1', scheduleId: 's2', adults: 4, children: 0, paymentMethod: 'on_meeting', total: 280, paid: 0, status: 'pending', createdAt: '2026-12-11T11:20:00+03:00' },
  { id: 'b6', code: 'TYB-2026-00110', customerName: 'خديجة عمر', phone: '+966500000006', country: 'تركيا', tripId: 't1', scheduleId: 's1', adults: 1, children: 0, paymentMethod: 'on_meeting', total: 70, paid: 0, status: 'cancelled', createdAt: '2026-12-05T13:00:00+03:00' },
];

/** Monthly confirmed bookings for the dashboard chart (sample). */
export const monthlyBookings = [
  { month: 'يوليو', value: 38 },
  { month: 'أغسطس', value: 52 },
  { month: 'سبتمبر', value: 61 },
  { month: 'أكتوبر', value: 74 },
  { month: 'نوفمبر', value: 96 },
  { month: 'ديسمبر', value: 118 },
];
export { placeGroups } from './places';
