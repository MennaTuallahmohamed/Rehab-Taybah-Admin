/**
 * The rest of the places from «دليل مزارات المدينة المنورة» (Dec 2026 edition).
 * The guide is a planning list: a place being listed does not mean it is open
 * for visits, so visit details stay cautious until Marwa verifies each one.
 */
import type { Place, PlaceArt, PlaceGroup, Suitability } from '../types';

const categoryOf: Record<PlaceGroup, string> = {
  mosque: 'c1',
  sira: 'c2',
  well: 'c2',
  landmark: 'c2',
  museum: 'c4',
};

const defaultArt: Record<PlaceGroup, PlaceArt> = {
  mosque: 'arches',
  sira: 'mountain',
  well: 'palms',
  landmark: 'palms',
  museum: 'museum',
};

const defaultVisit: Record<PlaceGroup, string> = {
  mosque: 'مفتوح غالبًا في أوقات الصلاة. تأكد من مواعيد الفتح قبل الزيارة.',
  sira: 'موقع مفتوح في الغالب. الزيارة الأنسب في الصباح الباكر أو قبل المغرب، مع ماء وحذاء مريح.',
  well: 'بعض الآبار داخل مزارع أو أملاك خاصة، وقد تكون المشاهدة من الخارج فقط. تأكد من الإتاحة قبل الذهاب.',
  landmark: 'تأكد من حالة الإتاحة قبل الزيارة، فبعض المواقع تكون المشاهدة فيها من الخارج فقط.',
  museum: 'تحقق من ساعات العمل والحجز والأسعار من القنوات الرسمية قبل الزيارة.',
};

interface Seed {
  slug: string;
  name: string;
  nameEn: string;
  summary: string;
  history?: string;
  quote?: Place['quote'];
  visitInfo?: string;
  suitability?: Suitability[];
  art?: PlaceArt;
  location?: Place['location'];
  bookable?: boolean;
}

let n = 100;
const make =
  (group: PlaceGroup) =>
  (seed: Seed): Place => ({
    id: `p${++n}`,
    slug: seed.slug,
    name: seed.name,
    nameEn: seed.nameEn,
    summary: seed.summary,
    history: seed.history ?? seed.summary,
    quote: seed.quote,
    categoryId: categoryOf[group],
    group,
    location: seed.location,
    visitInfo: seed.visitInfo ?? defaultVisit[group],
    suitability: seed.suitability ?? ['families'],
    art: seed.art ?? defaultArt[group],
    bookable: seed.bookable ?? true,
  });

const mosque = make('mosque');
const sira = make('sira');
const well = make('well');
const landmark = make('landmark');
const museum = make('museum');

export const guidePlaces: Place[] = [
  // أولًا: المساجد النبوية والتاريخية
  mosque({
    slug: 'prophets-mosque',
    name: 'المسجد النبوي الشريف',
    nameEn: "The Prophet's Mosque",
    summary: 'الحجرة النبوية الشريفة، والروضة الشريفة، والسلام على النبي ﷺ وصاحبيه.',
    history:
      'المسجد الذي بناه النبي ﷺ بعد هجرته إلى المدينة، وفيه الحجرة النبوية الشريفة والروضة الشريفة. يقصده الزائر للصلاة فيه، وللسلام على النبي ﷺ وعلى صاحبيه أبي بكر وعمر رضي الله عنهما، وفق تنظيمات الزيارة.',
    quote: { text: 'صلاةٌ في مسجدي هذا خيرٌ من ألف صلاةٍ فيما سواه إلا المسجد الحرام', source: 'متفق عليه' },
    visitInfo: 'مفتوح على مدار اليوم. زيارة الروضة الشريفة بموعد مسبق عبر تطبيق نسك.',
    suitability: ['elderly', 'families', 'women', 'wheelchair'],
    art: 'mosque',
    location: { lat: 24.4672, lng: 39.6112 },
  }),
  mosque({
    slug: 'ghamama-mosque',
    name: 'مسجد الغمامة (المصلى)',
    nameEn: 'Al-Ghamama Mosque',
    summary: 'من المواقع التاريخية المرتبطة بصلاة العيد والاستسقاء.',
    history:
      'يقع قريبًا من المسجد النبوي، في الموضع الذي عُرف قديمًا بالمصلى، ويرتبط بصلاة العيد وصلاة الاستسقاء. يمكن زيارته سيرًا على الأقدام مع المساجد التاريخية المجاورة له.',
    suitability: ['elderly', 'families', 'women'],
  }),
  mosque({
    slug: 'abu-bakr-mosque',
    name: 'مسجد أبي بكر الصديق رضي الله عنه',
    nameEn: 'Abu Bakr Mosque',
    summary: 'من المساجد التاريخية في المنطقة القريبة من المسجد النبوي.',
    history:
      'أحد المساجد التاريخية القريبة من المسجد النبوي ومسجد الغمامة، ويُنسب إلى الصديق رضي الله عنه. مناسب لجولة قصيرة سيرًا على الأقدام.',
    suitability: ['elderly', 'families', 'women'],
  }),
  mosque({
    slug: 'ali-mosque',
    name: 'مسجد علي بن أبي طالب رضي الله عنه',
    nameEn: 'Ali ibn Abi Talib Mosque',
    summary: 'من المساجد التاريخية في المنطقة الغربية للمسجد النبوي.',
    history:
      'من المساجد التاريخية القريبة من المسجد النبوي من جهة الغرب، ويُنسب إلى علي بن أبي طالب رضي الله عنه، ويُزار عادة ضمن جولة المساجد القريبة من مسجد الغمامة.',
    suitability: ['elderly', 'families', 'women'],
  }),
  mosque({
    slug: 'omar-mosque',
    name: 'مسجد عمر بن الخطاب رضي الله عنه',
    nameEn: 'Omar ibn al-Khattab Mosque',
    summary: 'من المعالم التاريخية التي ترد ضمن مسارات المواقع الإسلامية.',
    history:
      'مسجد تاريخي يُنسب إلى عمر بن الخطاب رضي الله عنه، ويرد ضمن مسارات زيارة المواقع الإسلامية في المدينة المنورة.',
    suitability: ['elderly', 'families', 'women'],
  }),
  mosque({
    slug: 'jumuah-mosque',
    name: 'مسجد الجمعة',
    nameEn: "Al-Jumu'ah Mosque",
    summary: 'الموضع الذي صلّى فيه النبي ﷺ أول جمعة بعد قدومه من قباء إلى المدينة.',
    history:
      'في هذا الموضع أدركت النبيَّ ﷺ صلاةُ الجمعة وهو في طريقه من قباء إلى المدينة، فصلّاها فيه، فكانت أول جمعة صلاها ﷺ بعد الهجرة.',
    suitability: ['elderly', 'families', 'women'],
  }),
  mosque({
    slug: 'suqya-mosque',
    name: 'مسجد السقيا',
    nameEn: 'As-Suqya Mosque',
    summary: 'مسجد تاريخي صغير من المساجد المرتبطة بالسيرة.',
    history: 'مسجد تاريخي صغير من مساجد المدينة المرتبطة بالسيرة النبوية، ويُزار ضمن الجولات التاريخية.',
  }),
  mosque({
    slug: 'ijabah-mosque',
    name: 'مسجد الإجابة (مسجد بني معاوية)',
    nameEn: 'Al-Ijabah Mosque',
    summary: 'يرتبط بدعاء النبي ﷺ فيه ربه بثلاث، فأُعطي اثنتين.',
    history:
      'مسجد بني معاوية من الأنصار، صلّى فيه النبي ﷺ ودعا ربه طويلًا، فسأله ثلاثًا فأعطاه اثنتين ومنعه واحدة، كما في صحيح مسلم.',
  }),
  mosque({
    slug: 'sajdah-mosque',
    name: 'مسجد السجدة (مسجد أبي ذر)',
    nameEn: 'As-Sajdah Mosque',
    summary: 'مسجد تاريخي يُعرف أيضًا بمسجد أبي ذر.',
    history: 'من المساجد التاريخية في المدينة المنورة، ويُعرف باسمين: مسجد السجدة ومسجد أبي ذر.',
  }),
  mosque({
    slug: 'fath-mosque',
    name: 'مسجد الفتح',
    nameEn: 'Al-Fath Mosque',
    summary: 'أبرز مساجد منطقة الخندق على سفح جبل سلع.',
    history:
      'أشهر المساجد في منطقة الخندق، ويرتبط بأحداث غزوة الأحزاب في السنة الخامسة للهجرة، ويقع على سفح جبل سلع.',
  }),
  mosque({
    slug: 'salman-mosque',
    name: 'مسجد سلمان الفارسي',
    nameEn: 'Salman al-Farsi Mosque',
    summary: 'من مساجد منطقة الخندق، ويُنسب إلى سلمان الفارسي رضي الله عنه.',
    history: 'من المساجد الواقعة في منطقة الخندق والمساجد السبعة، ويُنسب إلى الصحابي سلمان الفارسي رضي الله عنه.',
  }),
  mosque({
    slug: 'bani-unaif-mosque',
    name: 'مسجد بني أنيف',
    nameEn: 'Bani Unaif Mosque',
    summary: 'مسجد تاريخي صغير من مساجد المدينة القديمة.',
  }),
  mosque({
    slug: 'manaratain-mosque',
    name: 'مسجد المنارتين',
    nameEn: 'Al-Manaratain Mosque',
    summary: 'من المساجد التاريخية التي ترد في قوائم مزارات المدينة.',
  }),
  mosque({
    slug: 'shaykhain-mosque',
    name: 'مسجد الشيخين',
    nameEn: 'Ash-Shaykhain Mosque',
    summary: 'من المساجد التاريخية الواقعة في الطريق إلى جبل أحد.',
  }),
  mosque({
    slug: 'bani-haritha-mosque',
    name: 'مسجد بني حارثة (المستراح)',
    nameEn: 'Bani Haritha Mosque',
    summary: 'مسجد تاريخي يُعرف أيضًا بمسجد المستراح.',
  }),
  mosque({
    slug: 'fasih-mosque',
    name: 'مسجد الفسح',
    nameEn: 'Al-Fasih Mosque',
    summary: 'مسجد صغير من المساجد التاريخية قرب جبل أحد.',
  }),

  // ثانيًا: مواقع الغزوات والسيرة النبوية
  sira({
    slug: 'uhud-martyrs',
    name: 'مقبرة شهداء أحد',
    nameEn: 'Uhud Martyrs Cemetery',
    summary: 'تضم قبور شهداء الغزوة، ومنهم حمزة بن عبد المطلب رضي الله عنه.',
    history:
      'عند سفح جبل أحد، وتضم قبور شهداء غزوة أحد في السنة الثالثة للهجرة، ومنهم سيد الشهداء حمزة بن عبد المطلب رضي الله عنه.',
    suitability: ['elderly', 'families'],
  }),
  sira({
    slug: 'archers-hill',
    name: 'جبل الرماة (جبل عينين)',
    nameEn: 'Archers Hill',
    summary: 'يرتبط بتمركز الرماة خلال غزوة أحد.',
    history: 'جبل صغير مقابل جبل أحد، وضع عليه النبي ﷺ الرماة يوم غزوة أحد، ويطل على مقبرة الشهداء.',
  }),
  sira({
    slug: 'mount-sala',
    name: 'جبل سلع',
    nameEn: "Mount Sala'",
    summary: 'من المعالم الجغرافية المرتبطة بأحداث غزوة الخندق.',
    history: 'جبل في شمال غرب المسجد النبوي، ويرتبط بأحداث غزوة الخندق، وعلى سفحه تقع المساجد السبعة.',
  }),
  sira({
    slug: 'saqifah',
    name: 'سقيفة بني ساعدة',
    nameEn: "Saqifat Bani Sa'ida",
    summary: 'موقع تاريخي ارتبط باجتماع الأنصار بعد وفاة النبي ﷺ.',
    history: 'الموضع الذي اجتمع فيه الأنصار بعد وفاة النبي ﷺ، وهو اليوم حديقة قريبة من المسجد النبوي من جهة الغرب.',
    suitability: ['elderly', 'families', 'women'],
  }),
  sira({
    slug: 'khandaq-sites',
    name: 'مواقع غزوة الأحزاب والخندق',
    nameEn: 'Battle of the Trench Sites',
    summary: 'المواضع المرتبطة بحفر الخندق ودفاع المدينة في غزوة الأحزاب.',
  }),
  sira({
    slug: 'uhud-shiab',
    name: 'شعب الجرار في جبل أحد',
    nameEn: 'Shi\'b al-Jirar, Uhud',
    summary: 'شعب في جبل أحد يرد في مسارات زيارة مواقع الغزوة.',
  }),
  sira({
    slug: 'mustazal-garden',
    name: 'بستان المستظل',
    nameEn: 'Al-Mustazal Garden',
    summary: 'من المواقع التاريخية التي ترد في قوائم مزارات المدينة.',
    art: 'palms',
  }),

  // ثالثًا: الآبار التاريخية
  well({
    slug: 'ghars-well',
    name: 'بئر غرس',
    nameEn: 'Ghars Well',
    summary: 'ورد ارتباطها بالسيرة النبوية، وتُنسب إليها روايات عن شرب النبي ﷺ من مائها.',
  }),
  well({
    slug: 'rumah-well',
    name: 'بئر رومة (بئر عثمان)',
    nameEn: 'Rumah Well (Uthman Well)',
    summary: 'ارتبطت بشراء عثمان بن عفان رضي الله عنه للبئر وجعلها للمسلمين.',
    history:
      'اشتراها عثمان بن عفان رضي الله عنه وجعلها سقيا للمسلمين، فصارت من أشهر الأوقاف في التاريخ الإسلامي.',
  }),
  well({
    slug: 'aris-well',
    name: 'بئر أريس (بئر الخاتم)',
    nameEn: 'Aris Well',
    summary: 'ترتبط بقصة خاتم النبي ﷺ الذي وقع فيها.',
    history: 'قرب مسجد قباء، وتُعرف ببئر الخاتم لأن خاتم النبي ﷺ سقط فيها في خلافة عثمان رضي الله عنه.',
  }),
  well({ slug: 'ezq-well', name: 'بئر عذق', nameEn: "Idhq Well", summary: 'من الآبار التاريخية في المدينة المنورة.' }),
  well({ slug: 'ehen-well', name: 'بئر العهن (اليسيرة)', nameEn: "Al-'Ihn Well", summary: 'من الآبار التاريخية، وتُعرف أيضًا باسم اليسيرة.' }),
  well({ slug: 'faqir-well', name: 'بئر الفقير (بئر سلمان الفارسي)', nameEn: 'Al-Faqir Well', summary: 'بئر تاريخية تُنسب إلى سلمان الفارسي رضي الله عنه.' }),
  well({ slug: 'anas-well', name: 'بئر أنس بن مالك', nameEn: 'Anas ibn Malik Well', summary: 'بئر تاريخية تُنسب إلى الصحابي أنس بن مالك رضي الله عنه.' }),

  // رابعًا: القصور والمعالم الأثرية والأودية
  landmark({
    slug: 'urwa-palace',
    name: 'قصر عروة بن الزبير',
    nameEn: "Urwa ibn al-Zubayr Palace",
    summary: 'معلم تاريخي وأثري على ضفاف وادي العقيق.',
    art: 'arches',
  }),
  landmark({
    slug: 'hijaz-station',
    name: 'محطة سكة حديد الحجاز',
    nameEn: 'Hijaz Railway Station',
    summary: 'محطة تاريخية مهمة من تاريخ المدينة الحديث.',
    history: 'المحطة الأخيرة لخط سكة حديد الحجاز الذي ربط الشام بالمدينة المنورة في أوائل القرن العشرين.',
    suitability: ['elderly', 'families', 'women'],
    art: 'arches',
  }),
  landmark({ slug: 'quba-castle', name: 'قلعة قباء', nameEn: 'Quba Castle', summary: 'من المعالم الأثرية في منطقة قباء.', art: 'arches' }),
  landmark({
    slug: 'aqiq-valley',
    name: 'وادي العقيق',
    nameEn: 'Al-Aqiq Valley',
    summary: 'من أشهر أودية المدينة المنورة، ويُعرف بالوادي المبارك.',
    quote: { text: 'أتاني الليلةَ آتٍ من ربي فقال: صلِّ في هذا الوادي المبارك', source: 'رواه البخاري' },
  }),
  landmark({ slug: 'bathan-valley', name: 'وادي بطحان', nameEn: 'Bathan Valley', summary: 'من الأودية التاريخية التي تخترق المدينة.' }),
  landmark({ slug: 'qanat-valley', name: 'وادي قناة', nameEn: 'Qanat Valley', summary: 'من أودية المدينة الكبيرة، ويمر قرب جبل أحد.' }),
  landmark({ slug: 'mount-eir', name: 'جبل عير', nameEn: 'Mount Eir', summary: 'من الجبال المعروفة في جنوب المدينة المنورة.', art: 'mountain' }),
  landmark({ slug: 'jammawat', name: 'الجماوات', nameEn: 'Al-Jammawat', summary: 'مجموعة جبال صغيرة غرب المدينة، ترد في كتب تاريخ المدينة.', art: 'mountain' }),

  // خامسًا: المتاحف والمعارض والوجهات الثقافية
  museum({
    slug: 'safiyyah-museum',
    name: 'متحف وبستان الصافية',
    nameEn: 'Safiyyah Museum & Gardens',
    summary: 'وجهة ثقافية وتراثية قرب المسجد النبوي، تضم مرافق وتجارب للزوار.',
    suitability: ['elderly', 'families', 'women', 'wheelchair'],
  }),
  museum({
    slug: 'seerah-museum',
    name: 'المعرض والمتحف الدولي للسيرة النبوية',
    nameEn: 'International Seerah Museum',
    summary: 'يقدم محتوى تعريفيًا وتقنيات عرض حديثة عن السيرة النبوية والحضارة الإسلامية.',
    suitability: ['elderly', 'families', 'women', 'wheelchair'],
  }),
  museum({
    slug: 'mosque-architecture-exhibition',
    name: 'معرض عمارة المسجد النبوي',
    nameEn: "Prophet's Mosque Architecture Exhibition",
    summary: 'يعرض جوانب من تطور عمارة المسجد النبوي عبر العصور.',
    suitability: ['elderly', 'families', 'women', 'wheelchair'],
  }),
  museum({ slug: 'hijaz-railway-museum', name: 'متحف سكة الحجاز', nameEn: 'Hijaz Railway Museum', summary: 'متحف عن تاريخ سكة حديد الحجاز ومحطتها في المدينة.', suitability: ['elderly', 'families', 'women'] }),
  museum({ slug: 'two-holy-mosques-exhibition', name: 'معرض الحرمين الشريفين', nameEn: 'Two Holy Mosques Exhibition', summary: 'معرض عن عمارة الحرمين الشريفين وتاريخهما.', suitability: ['elderly', 'families', 'women'] }),
  museum({
    slug: 'quran-complex',
    name: 'مجمع الملك فهد لطباعة المصحف الشريف',
    nameEn: 'King Fahd Quran Printing Complex',
    summary: 'جهة متخصصة في طباعة المصحف وخدمته.',
    visitInfo: 'الزيارة تخضع لترتيبات المجمع. تأكد من مواعيد الزيارة قبل الذهاب.',
    suitability: ['elderly', 'families', 'women'],
  }),
  museum({
    slug: 'madinah-research-center',
    name: 'مركز بحوث ودراسات المدينة المنورة',
    nameEn: 'Madinah Research & Studies Center',
    summary: 'مرجع بحثي وتوثيقي عن تاريخ المدينة، وليس بالضرورة مزارًا مفتوحًا للزيارة العامة.',
    visitInfo: 'مرجع بحثي، وليس مزارًا مفتوحًا للزيارة العامة بالضرورة.',
    bookable: false,
  }),
];

export const placeGroups: { id: PlaceGroup; label: string; short: string }[] = [
  { id: 'mosque', label: 'المساجد النبوية والتاريخية', short: 'المساجد' },
  { id: 'sira', label: 'مواقع الغزوات والسيرة النبوية', short: 'السيرة والغزوات' },
  { id: 'well', label: 'الآبار التاريخية', short: 'الآبار' },
  { id: 'landmark', label: 'القصور والمعالم الأثرية والأودية', short: 'المعالم والأودية' },
  { id: 'museum', label: 'المتاحف والمعارض والوجهات الثقافية', short: 'المتاحف' },
];
