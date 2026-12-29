import {
  CouponDefinition,
  EditorialArticle,
  FandoghCourse,
  FandoghProduct,
  Order,
  PaymentMethod,
  ProductReview,
  SavedAddress,
  ShippingMethod,
  TestimonialItem
} from '../models/commerce.models';

/**
 * Isolated development seed dataset used exclusively by `local-store.adapters.ts`.
 * UI components MUST read data through repository tokens in `domain/ports/repositories.ts`.
 */
export const HERO_IMAGE = '/images/hero-patisserie.jpg';
export const ACADEMY_WORKSHOP_IMAGE = '/images/academy-workshop.jpg';

export const PRODUCT_CATEGORIES = [
  'مواد اولیه',
  'ابزار و قالب',
  'تجهیزات قنادی',
  'محصولات دیجیتال'
] as const;

export const COURSE_CATEGORIES = [
  'پتیسری مدرن',
  'نانوایی حرفه‌ای',
  'شکلات و دسر',
  'دکور و کارگاه'
] as const;

export const SEED_PRODUCTS: FandoghProduct[] = [
  {
    id: 'fdg-01',
    sku: 'FDG-CHOC-70',
    name: 'شکلات کوورتور تلخ ۷۰٪ بلژیکی',
    category: 'مواد اولیه',
    subtitle: 'کالت یکدست برای تمپرینگ، گاناش و روکش‌های حرفه‌ای.',
    type: 'بسته ۵۰۰ گرم · کره کاکائو خالص',
    price: 940000,
    oldPrice: 1080000,
    rating: '۴٫۹',
    reviews: 96,
    tag: 'پرفروش',
    inStock: true,
    stockCount: 18,
    image: '/images/product-chocolate.jpg',
    visualTone: 'cocoa',
    variants: ['۵۰۰ گرم', '۱ کیلوگرم', '۲٫۵ کیلوگرم'],
    specs: [
      { label: 'درصد کاکائو', value: '۷۰٫۵ درصد' },
      { label: 'درجه روانی', value: '۳ از ۵ (استاندارد قنادی)' },
      { label: 'مبدأ دانه', value: 'ساحل عاج و غنا' },
      { label: 'ماندگاری', value: '۱۸ ماه در دمای ۱۶ تا ۱۸ درجه' }
    ],
    benefits: ['ذوب سریع و تمپرینگ پایدار', 'عطر برشته و پایان متعادل', 'بسته‌بندی ضد رطوبت'],
    description:
      'شکلات کوورتور حرفه‌ای با کره کاکائو خالص، ایده‌آل برای ساخت گاناش ابریشمی، ترافل، موس‌های فرانسوی و دکورهای براق. تعادل تلخی و نت‌های آجیلی آن باعث می‌شود بدون نیاز به افزودنی، طعمی عمیق و تمیز در دسرها بسازد.'
  },
  {
    id: 'fdg-02',
    sku: 'FDG-FLR-T55',
    name: 'آرد نان و لایه‌سازی فرانسوی T55',
    category: 'مواد اولیه',
    subtitle: 'آسیاب‌شده با سنگ برای خمیر کروسان، تارت و باگت ترد.',
    type: 'کیسه ۲ کیلوگرم · پروتئین ۱۱٫۵٪',
    price: 385000,
    rating: '۴٫۸',
    reviews: 74,
    tag: 'انتخاب کارگاه',
    inStock: true,
    stockCount: 32,
    image: '/images/product-flour.jpg',
    visualTone: 'linen',
    variants: ['۱ کیلوگرم', '۲ کیلوگرم', '۵ کیلوگرم'],
    specs: [
      { label: 'پروتئین', value: '۱۱٫۵ درصد' },
      { label: 'خاکستر', value: '۰٫۵۵ درصد' },
      { label: 'نوع آسیاب', value: 'سنگی کنترل‌شده' },
      { label: 'کاربرد اصلی', value: 'کروسان، بریوش، باگت' }
    ],
    benefits: ['شبکه گلوتن انعطاف‌پذیر', 'بافت لانه‌زنبوری یکنواخت', 'بدون سفیدکننده و افزودنی'],
    description:
      'آرد T55 انتخابی مطمئن برای خمیرهای تخمیری و لایه‌ای است. میزان دقیق پروتئین آن کشسانی خوبی در زمان لمینیشن کره ایجاد می‌کند و پوسته‌ای طلایی و شکننده پس از پخت می‌دهد.'
  },
  {
    id: 'fdg-03',
    sku: 'FDG-TOOL-SET4',
    name: 'ست ابزار پایه‌ قنادی استیل و برنج',
    category: 'ابزار و قالب',
    subtitle: 'وردنه چوبی راش، پالت خم، همزن دستی برنجی و کاسه سرامیک.',
    type: 'مجموعه ۴ تکه · ساخت دستی',
    price: 2150000,
    oldPrice: 2450000,
    rating: '۵٫۰',
    reviews: 41,
    tag: 'مجموعه ویژه',
    inStock: true,
    stockCount: 7,
    image: '/images/product-tools.jpg',
    visualTone: 'brass',
    variants: ['ست استاندارد ۴ تکه', 'ست کامل با کاردک زاویه‌دار'],
    specs: [
      { label: 'جنس پالت', value: 'استیل ضدزنگ ۳۰۴' },
      { label: 'دسته وردنه', value: 'چوب راش روغن‌خورده' },
      { label: 'کاسه', value: 'سنگین‌وزن سرامیک مات' },
      { label: 'گارانتی', value: '۲ سال تعویض قطعه' }
    ],
    benefits: ['توازن وزنی دقیق در دست', 'مقاوم در برابر حرارت و رطوبت', 'بسته‌بندی مناسب هدیه'],
    description:
      'ابزارهایی که هر روز با لذت روی میز کار از آن‌ها استفاده می‌کنید. ترکیب استیل برس‌خورده، برنج گرم و چوب راش طبیعی، دقت کار با خامه، مرنگ و خمیرهای ظریف را بالا می‌برد.'
  },
  {
    id: 'fdg-04',
    sku: 'FDG-VAN-100',
    name: 'عصاره طبیعی وانیل ماداگاسکار',
    category: 'مواد اولیه',
    subtitle: 'تهیه‌شده از غلاف کامل وانیل بوربون با بطری قطره چکان کهربایی.',
    type: 'بطری ۱۰۰ میلی‌لیتر · خالص',
    price: 690000,
    rating: '۴٫۹',
    reviews: 58,
    inStock: true,
    stockCount: 14,
    image: '/images/product-vanilla.jpg',
    visualTone: 'amber',
    variants: ['۵۰ میلی‌لیتر', '۱۰۰ میلی‌لیتر'],
    specs: [
      { label: 'منشأ غلاف', value: 'منطقه ساوا، ماداگاسکار' },
      { label: 'روش عصاره‌گیری', value: 'سرد و آهسته (۶ ماه)' },
      { label: 'بسته‌بندی', value: 'شیشه ضد نور UV' },
      { label: 'کاربرد', value: 'کرم پاتیسیر، بستنی، کیک اسفنجی' }
    ],
    benefits: ['عطر گرم و گل‌دار طبیعی', 'بدون رنگ مصنوعی و شکر افزوده', 'پخش بو پایدار در فر'],
    description:
      'تنها چند قطره از عصاره خالص وانیل بوربون، ساختار عطری کرم پاتیسیر، پاناکوتا و بیسکوییت‌های کره‌ای را دگرگون می‌کند. بطری کهربایی ضخیم از ترکیبات معطر در برابر نور محافظت می‌کند.'
  },
  {
    id: 'fdg-05',
    sku: 'FDG-THRM-01',
    name: 'دماسنج دیجیتال سریع لیزری و میله‌ای',
    category: 'تجهیزات قنادی',
    subtitle: 'دقت ۰٫۱ درجه سانتی‌گراد برای تمپرینگ شکلات و پخت کارامل.',
    type: 'محدوده ۵۰- تا ۳۰۰+ درجه · ضد آب',
    price: 1290000,
    rating: '۴٫۸',
    reviews: 33,
    tag: 'حرفه‌ای',
    inStock: true,
    stockCount: 11,
    visualTone: 'stone',
    variants: ['مدل استودیو مشکی', 'مدل استیل برس‌خورده'],
    specs: [
      { label: 'سرعت خوانش', value: '۱٫۵ ثانیه' },
      { label: 'دقت اندازه‌گیری', value: '±۰٫۱ درجه سانتی‌گراد' },
      { label: 'طول پروب', value: '۱۲ سانتی‌متر استیل پزشکی' },
      { label: 'استاندارد بدنه', value: 'IP65 مقاوم در برابر پاشش آب' }
    ],
    benefits: ['نمایشگر خوانا در نور کم', 'خاموشی هوشمند و نگهداری دما', 'کالیبره‌شده در کارخانه'],
    description:
      'ابزار ضروری برای رسیدن به بافت براق شکلات تمپرشده و کنترل نقطه شکست شربت شکر. طراحی سبک و ارگونومیک آن کار با یک دست را هنگام هم زدن ساده‌تر می‌کند.'
  },
  {
    id: 'fdg-06',
    sku: 'FDG-EBOOK-BP',
    name: 'کتابچه دیجیتال درصدهای نانوای حرفه‌ای',
    category: 'محصولات دیجیتال',
    subtitle: '۱۲ فرمول تست‌شده نان‌های تخمیری همراه با جدول محاسبه خودکار.',
    type: 'فایل PDF و اکسل تعاملی · دانلود آنی',
    price: 420000,
    oldPrice: 540000,
    rating: '۴٫۹',
    reviews: 82,
    tag: 'تخفیف محدود',
    inStock: true,
    stockCount: 999,
    visualTone: 'sage',
    variants: ['نسخه فارسی کامل', 'نسخه دوزبانه فارسی و انگلیسی'],
    specs: [
      { label: 'تعداد صفحات', value: '۸۶ صفحه مصور' },
      { label: 'قالب فایل', value: 'PDF چاپی + XLSX فرمول‌دار' },
      { label: 'مناسب برای', value: 'نانوایان خانگی و کارگاهی' },
      { label: 'به‌روزرسانی', value: 'دسترسی دائمی رایگان' }
    ],
    benefits: ['مقیاس‌پذیری خودکار دستورها', 'راهنمای مدیریت دمای آب و تخمیر', 'پشتیبانی پرسش‌وپاسخ'],
    description:
      'یک مرجع عملی برای محاسبه دقیق هیدراسیون، دمای خمیر و نسبت استارتر در نان‌های روستایی، چاودار، فوکاچیا و بریوش تخمیری.'
  },
  {
    id: 'fdg-07',
    sku: 'FDG-MOLD-ENT8',
    name: 'قالب سیلیکونی مدرن آنترمه ۸ حفره',
    category: 'ابزار و قالب',
    subtitle: 'سیلیکون پلاتینیوم اروپایی با لبه گرد و جداسازی بدون چسبندگی.',
    type: 'مقاوم از ۶۰- تا ۲۳۰+ درجه',
    price: 860000,
    rating: '۴٫۷',
    reviews: 29,
    inStock: true,
    stockCount: 9,
    visualTone: 'stone',
    variants: ['فرم استوانه مینیمال', 'فرم گنبدی کلاسیک'],
    specs: [
      { label: 'جنس قالب', value: 'سیلیکون ۱۰۰٪ پلاتینیوم' },
      { label: 'ظرفیت هر حفره', value: '۱۱۰ میلی‌لیتر' },
      { label: 'تعداد حفره', value: '۸ عدد' },
      { label: 'شست‌وشو', value: 'قابل شست‌وشو در ماشین ظرفشویی' }
    ],
    benefits: ['سطح آینه‌ای پس از خارج کردن موس', 'بدون انتقال بو یا طعم', 'مناسب فریزر سریع و فر'],
    description:
      'طراحی‌شده برای دسرهای تک‌نفره مدرن با خطوط نرم و تمیز. انعطاف‌پذیری کنترل‌شده لبه قالب باعث می‌شود دسر یخ‌زده بدون ترک خوردن از قالب جدا شود.'
  },
  {
    id: 'fdg-08',
    sku: 'FDG-SCL-01G',
    name: 'ترازوی دیجیتال دقیق قنادی ۰٫۱ گرمی',
    category: 'تجهیزات قنادی',
    subtitle: 'صفحه شیشه‌ای مات ضد لک با تایمر داخلی برای رسپی‌های حساس.',
    type: 'حداکثر ظرفیت ۳ کیلوگرم · شارژی USB-C',
    price: 1580000,
    rating: '۴٫۹',
    reviews: 47,
    inStock: false,
    stockCount: 0,
    visualTone: 'cocoa',
    variants: ['ذغالی مات', 'عاجی گرم'],
    specs: [
      { label: 'دقت سنسور', value: '۰٫۱ گرم' },
      { label: 'ظرفیت', value: '۳۰۰۰ گرم' },
      { label: 'منبع تغذیه', value: 'باتری لیتیومی قابل شارژ USB-C' },
      { label: 'ابعاد کفه', value: '۱۵ × ۱۵ سانتی‌متر' }
    ],
    benefits: ['تایمر هم‌زمان کنار وزن', 'واکنش سریع بدون پرش عدد', 'بدنه کم‌ضخامت و مینیمال'],
    description:
      'در شیرینی‌پزی و شکلات‌سازی تفاوت یک گرم می‌تواند نتیجه را تغییر دهد. این ترازو با سنسور پایدار و نمایشگر مخفی، دقت آزمایشگاهی را روی میز کار می‌آورد.'
  }
];

export const SEED_COURSES: FandoghCourse[] = [
  {
    id: 'crs-01',
    code: '01',
    title: 'شیرینی‌پزی مدرن فرانسوی و آنترمه',
    category: 'پتیسری مدرن',
    level: 'متوسط',
    format: 'ترکیبی',
    hours: 24,
    lessons: 28,
    price: 6850000,
    oldPrice: 7600000,
    rating: '۴٫۹',
    students: 214,
    instructor: 'الهام فرهادی',
    instructorRole: 'سرآشپز پتیسری و مدرس ارشد',
    tag: 'پرمخاطب',
    image: ACADEMY_WORKSHOP_IMAGE,
    coverTone: 'espresso',
    nextCohort: '۱۵ بهمن ۱۴۰۵',
    summary: 'ساخت لایه‌های ترد، موس‌های سبک، اینسرت میوه‌ای و گلیز آینه‌ای بی‌نقص.',
    syllabus: [
      'معماری طعم و تعادل بافت در آنترمه مدرن',
      'ساخت اسفنج داکواز، ژوکوند و بیسکوییت برتون',
      'تهیه موس‌های پایه کرم آنگلز و مرنگ ایتالیایی',
      'اصول گلیز آینه‌ای و دکور مینیمال شکلاتی'
    ]
  },
  {
    id: 'crs-02',
    code: '02',
    title: 'نان‌های تخمیری و سوردو اصیل',
    category: 'نانوایی حرفه‌ای',
    level: 'مقدماتی',
    format: 'حضوری',
    hours: 18,
    lessons: 16,
    price: 5400000,
    rating: '۵٫۰',
    students: 168,
    instructor: 'مازیار کاظمی',
    instructorRole: 'نانوای آرتیسان و پژوهشگر تخمیر',
    tag: 'تکمیل به‌زودی',
    coverTone: 'oat',
    nextCohort: '۲۲ بهمن ۱۴۰۵',
    summary: 'از پرورش استارتر طبیعی تا لمس گلوتن، فرم‌دهی و پخت پوسته طلایی.',
    syllabus: [
      'شناخت آرد، آب و مدیریت دمای خمیر',
      'ساخت و تغذیه استارتر طبیعی پایدار',
      'تکنیک‌های اتولیز، فولد و تخمیر سرد',
      'خط‌زدن نان و مدیریت بخار در فر'
    ]
  },
  {
    id: 'crs-03',
    code: '03',
    title: 'شکلات‌سازی هنری و بن‌بن',
    category: 'شکلات و دسر',
    level: 'پیشرفته',
    format: 'حضوری',
    hours: 16,
    lessons: 14,
    price: 7200000,
    rating: '۴٫۹',
    students: 92,
    instructor: 'سارا نیازی',
    instructorRole: 'شکلات‌ساز و طراح دسر',
    coverTone: 'slate',
    nextCohort: '۵ اسفند ۱۴۰۵',
    summary: 'تسلط کامل بر تمپرینگ کریستالی، رنگ‌آمیزی کره کاکائو و فیلینگ‌های ماندگار.',
    syllabus: [
      'علم کریستالیزاسیون و سه روش تمپرینگ',
      'آماده‌سازی قالب‌های پلی‌کربنات و رنگ‌پاشی',
      'گاناش‌های پایدار با کنترل فعالیت آبی',
      'سیلینگ، دکور و بسته‌بندی کارگاهی'
    ]
  },
  {
    id: 'crs-04',
    code: '04',
    title: 'تارت و پاته؛ از پایه تا گارنیش',
    category: 'پتیسری مدرن',
    level: 'مقدماتی',
    format: 'آنلاین',
    hours: 12,
    lessons: 19,
    price: 3450000,
    rating: '۴٫۸',
    students: 325,
    instructor: 'الهام فرهادی',
    instructorRole: 'سرآشپز پتیسری و مدرس ارشد',
    tag: 'آنلاین دائمی',
    coverTone: 'sage',
    nextCohort: 'شروع فوری',
    summary: 'راز خمیر ترد سابله که در فر جمع نمی‌شود، همراه با ۶ کرم و فیلینگ فصلی.',
    syllabus: [
      'انواع خمیر سابله، سوکره و بریزه',
      'تکنیک رینگ‌بندی تمیز و پخت کور',
      'کرم لیمو، فرانجیپان فندق و کارامل نمکی',
      'تزئین میوه‌ای و نگهداری اصولی تارت'
    ]
  },
  {
    id: 'crs-05',
    code: '05',
    title: 'لایه سازی، کروسان و وینوآزری',
    category: 'نانوایی حرفه‌ای',
    level: 'پیشرفته',
    format: 'ترکیبی',
    hours: 20,
    lessons: 22,
    price: 6950000,
    rating: '۴٫۹',
    students: 138,
    instructor: 'مازیار کاظمی',
    instructorRole: 'نانوای آرتیسان و پژوهشگر تخمیر',
    coverTone: 'amber',
    nextCohort: '۱۲ اسفند ۱۴۰۵',
    summary: 'رسیدن به ساختار لانه‌زنبوری شفاف در کروسان کلاسیک، پین‌او‌شکلان و دنیش.',
    syllabus: [
      'انتخاب کره مناسب و تنظیم دمای اتاق کار',
      'تکنیک لاک‌این و انواع فولد حرفه‌ای',
      'برش، رول‌کردن و پروفینگ کنترل‌شده',
      'براش زدن تخم‌مرغ و منحنی پخت طلایی'
    ]
  },
  {
    id: 'crs-06',
    code: '06',
    title: 'طراحی و دکور کیک مینیمال',
    category: 'دکور و کارگاه',
    level: 'متوسط',
    format: 'آنلاین',
    hours: 14,
    lessons: 20,
    price: 3980000,
    rating: '۴٫۷',
    students: 249,
    instructor: 'نرگس راد',
    instructorRole: 'استایلیست و طراح کیک',
    coverTone: 'rose',
    nextCohort: 'شروع فوری',
    summary: 'اصول ترکیب رنگ طبیعی، بافت‌سازی با باترکرم ابریشمی و عکاسی تمیز از کار.',
    syllabus: [
      'زیرسازی تمیز و شارپ‌اج بدون ترک',
      'باترکرم سوئیسی و رنگ‌آمیزی ملایم و طبیعی',
      'تکنیک‌های مینیمال با پالت و گل خوراکی',
      'کادربندی و نور طبیعی برای نمایش کار'
    ]
  }
];

export const SEED_ARTICLES: EditorialArticle[] = [
  {
    id: 'art-01',
    category: 'علم شیرینی‌پزی',
    title: 'چرا دمای کره در لایه‌سازی کروسان از خود دستور مهم‌تر است؟',
    readTime: '۶ دقیقه مطالعه',
    date: '۱۲ دی ۱۴۰۵',
    excerpt: 'بررسی دقیق نقطه انعطاف کره و خمیر تا در زمان رول کردن نه بشکند و نه جذب آرد شود.'
  },
  {
    id: 'art-02',
    category: 'مواد اولیه',
    title: 'تفاوت واقعی شکلات کوورتور و شکلات کامپوند در دسرهای سرد',
    readTime: '۵ دقیقه مطالعه',
    date: '۴ دی ۱۴۰۵',
    excerpt: 'چگونه کره کاکائو خالص دهان‌پردازی، درخشندگی و پایداری طعم را در گاناش و موس تغییر می‌دهد.'
  },
  {
    id: 'art-03',
    category: 'نان تخمیری',
    title: 'راهنمای ساده خواندن بافت داخلی نان و اصلاح زمان تخمیر',
    readTime: '۷ دقیقه مطالعه',
    date: '۲۵ آذر ۱۴۰۵',
    excerpt: 'تشخیص تخمیر ناقص از تخمیر بیش‌ازحد تنها با نگاه کردن به ساختار حفره‌ها و دیواره برش.'
  }
];

export const SEED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-01',
    name: 'مینا شریفی',
    role: 'بنیان‌گذار کارگاه شیرینی‌پزی',
    organization: 'استودیو نان و بره، تهران',
    quote: 'پس از دوره آنترمه فندق، ساختار منوی دسرهایمان را کامل بازنویسی کردیم و ضایعات گلیز به کمتر از یک‌پنجم رسید.'
  },
  {
    id: 't-02',
    name: 'پدرام رستگار',
    role: 'نانوای مستقل',
    organization: 'نانوایی سوردو شیراز',
    quote: 'کیفیت یکنواخت آرد و ابزارهایی که از فروشگاه فندق تهیه می‌کنم، همان دقتی است که برای تولید روزانه لازم داشتیم.'
  },
  {
    id: 't-03',
    name: 'رها کریمی',
    role: 'هنرجوی دوره تارت و پاته',
    organization: 'اصفهان',
    quote: 'توضیح دلیل پشت هر مرحله باعث شد به جای حفظ کردن یک دستور، واقعاً رفتار خمیر و کرم را بفهمم.'
  }
];

export const SEED_SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'shp-express',
    code: 'tehran_express',
    title: 'پیک اختصاصی تهران',
    description: 'ارسال با باکس خنک‌دار برای حفظ کیفیت شکلات و مواد حساس در شهر تهران.',
    etaLabel: 'تحویل در همان روز یا روز کاری بعد',
    baseFee: 95000,
    freeOver: 1800000,
    requiresDateSlot: true,
    availableTimeSlots: ['۹:۰۰ تا ۱۳:۰۰', '۱۳:۰۰ تا ۱۷:۰۰', '۱۷:۰۰ تا ۲۱:۰۰']
  },
  {
    id: 'shp-pishtaz',
    code: 'pishtaz',
    title: 'پست پیشتاز سراسری',
    description: 'ارسال به تمام شهرهای ایران با بسته‌بندی ضربه‌گیر و کد رهگیری مرسوله.',
    etaLabel: '۲ تا ۴ روز کاری',
    baseFee: 85000,
    freeOver: 1800000,
    requiresDateSlot: false,
    availableTimeSlots: []
  },
  {
    id: 'shp-tipax',
    code: 'tipax',
    title: 'تیپاکس (پس‌کرایه / درب منزل)',
    description: 'مناسب سفارش‌های حجیم کارگاهی و تجهیزات حساس با بیمه کامل مرسوله.',
    etaLabel: '۱ تا ۳ روز کاری',
    baseFee: 115000,
    requiresDateSlot: false,
    availableTimeSlots: []
  },
  {
    id: 'shp-pickup',
    code: 'pickup',
    title: 'تحویل حضوری از کارگاه فندق',
    description: 'تهران، سعادت‌آباد، بلوار دریا — آماده تحویل ۲ ساعت پس از تأیید سفارش.',
    etaLabel: 'رایگان · همه‌روزه ۱۰ تا ۱۸',
    baseFee: 0,
    requiresDateSlot: true,
    availableTimeSlots: ['۱۰:۰۰ تا ۱۴:۰۰', '۱۴:۰۰ تا ۱۸:۰۰']
  }
];

export const SEED_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'pay-shaparak',
    code: 'shaparak',
    title: 'پرداخت اینترنتی (درگاه بانکی شاپرک)',
    description: 'پرداخت امن با تمامی کارت‌های عضو شبکه شتاب و صدور آنی فاکتور.',
    badge: 'پیشنهادی'
  },
  {
    id: 'pay-card',
    code: 'card_to_card',
    title: 'کارت‌به‌کارت بانکی',
    description: 'مبلغ را به حساب کارگاه واریز کنید و کد پیگیری را در مرحله بعد ثبت نمایید.',
    bankDetails: {
      bankName: 'بانک سامان',
      cardNumber: '6219-8610-4412-9081',
      iban: 'IR140560081180004412908101',
      accountHolder: 'مجموعه آموزشی و فروشگاهی فندق'
    }
  },
  {
    id: 'pay-cod',
    code: 'cod',
    title: 'پرداخت در محل (ویژه تهران)',
    description: 'تسویه با دستگاه کارت‌خوان هنگام تحویل سفارش توسط پیک اختصاصی فندق.'
  }
];

export const SEED_COUPONS: CouponDefinition[] = [
  {
    code: 'FANDOGH10',
    title: '۱۰٪ تخفیف ویژه اعضای فندق',
    type: 'percent',
    value: 10,
    minSubtotal: 500000,
    maxDiscount: 350000
  },
  {
    code: 'WELCOME150',
    title: '۱۵۰٬۰۰۰ تومان تخفیف اولین خرید',
    type: 'fixed',
    value: 150000,
    minSubtotal: 800000
  },
  {
    code: 'FREESHIP',
    title: 'ارسال رایگان بدون محدودیت مبلغ',
    type: 'free_shipping',
    value: 0,
    minSubtotal: 0
  }
];

export const SEED_REVIEWS: ProductReview[] = [
  {
    id: 'rev-01',
    productId: 'fdg-01',
    authorName: 'سحر احمدی',
    rating: 5,
    comment: 'تمپرینگ بسیار روانی دارد و بعد از سرد شدن براقیت آینه‌ای عالی می‌دهد.',
    createdAt: '2026-12-10T10:20:00Z',
    verifiedPurchase: true
  },
  {
    id: 'rev-02',
    productId: 'fdg-01',
    authorName: 'آرش نوری',
    rating: 5,
    comment: 'بسته‌بندی کاملاً سالم و با باکس خنک‌دار رسید. طعم تلخ متعادلی برای گاناش دارد.',
    createdAt: '2026-12-18T14:05:00Z',
    verifiedPurchase: true
  },
  {
    id: 'rev-03',
    productId: 'fdg-02',
    authorName: 'نگار مومنی',
    rating: 5,
    comment: 'برای کروسان و باگت تست کردم، کشسانی خمیر عالی بود و بافت داخلی کاملاً سبک درآمد.',
    createdAt: '2026-12-14T08:45:00Z',
    verifiedPurchase: true
  }
];

export const SEED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-default-1',
    label: 'کارگاه / منزل',
    recipientName: 'مهدی قلوانی',
    phone: '09123456789',
    province: 'تهران',
    city: 'تهران',
    streetAddress: 'سعادت‌آباد، بلوار دریا، خیابان مطهری، پلاک ۲۴، واحد ۳',
    postalCode: '1998714521',
    isDefault: true
  }
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord-seed-1001',
    orderCode: 'FDG-1405-1001',
    status: 'DELIVERED',
    createdAt: '2026-12-15T09:30:00Z',
    updatedAt: '2026-12-17T15:10:00Z',
    items: [
      {
        productId: 'fdg-01',
        name: 'شکلات کوورتور تلخ ۷۰٪ بلژیکی',
        category: 'مواد اولیه',
        variant: '۵۰۰ گرم',
        unitPrice: 940000,
        oldPrice: 1080000,
        quantity: 2,
        lineTotal: 1880000,
        image: '/images/product-chocolate.jpg'
      }
    ],
    address: SEED_ADDRESSES[0],
    shipping: {
      methodId: 'shp-express',
      methodCode: 'tehran_express',
      methodTitle: 'پیک اختصاصی تهران',
      fee: 0,
      requestedDate: '2026-12-17',
      timeSlot: '۱۳:۰۰ تا ۱۷:۰۰',
      trackingNumber: 'EXP-884210',
      carrierName: 'ناوگان اختصاصی فندق'
    },
    payment: {
      methodCode: 'shaparak',
      methodTitle: 'پرداخت اینترنتی (درگاه بانکی شاپرک)',
      status: 'PAID',
      referenceCode: 'SHP-99421803',
      paidAt: '2026-12-15T09:32:00Z',
      amount: 2068000
    },
    pricing: {
      subtotal: 1880000,
      productSavings: 280000,
      couponDiscount: 0,
      shippingFee: 0,
      taxAmount: 188000,
      total: 2068000,
      currency: 'IRT'
    },
    timeline: [
      {
        id: 'ev-1',
        status: 'PENDING_PAYMENT',
        title: 'ثبت سفارش',
        description: 'سفارش با موفقیت در سیستم ثبت شد.',
        occurredAt: '2026-12-15T09:30:00Z'
      },
      {
        id: 'ev-2',
        status: 'PAID',
        title: 'تأیید پرداخت اینترنتی',
        description: 'پرداخت از طریق درگاه شاپرک با کد پیگیری SHP-99421803 انجام شد.',
        occurredAt: '2026-12-15T09:32:00Z'
      },
      {
        id: 'ev-3',
        status: 'PREPARING',
        title: 'آماده‌سازی و بسته‌بندی خنک‌دار',
        description: 'اقلام سفارش در انبار کارگاه کنترل کیفی و بسته‌بندی شدند.',
        occurredAt: '2026-12-16T11:00:00Z'
      },
      {
        id: 'ev-4',
        status: 'SHIPPED',
        title: 'تحویل به پیک اختصاصی',
        description: 'مرسوله با کد رهگیری EXP-884210 ارسال شد.',
        occurredAt: '2026-12-17T12:15:00Z'
      },
      {
        id: 'ev-5',
        status: 'DELIVERED',
        title: 'تحویل به مشتری',
        description: 'سفارش توسط گیرنده تحویل گرفته شد.',
        occurredAt: '2026-12-17T15:10:00Z'
      }
    ]
  }
];
