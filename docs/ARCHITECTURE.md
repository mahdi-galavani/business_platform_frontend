# معماری پروژه فندق (Frontend Architecture)

این پروژه با **Angular (Standalone Components + Signals)** طراحی شده و با الگوی **Ports & Adapters** به‌گونه‌ای سازمان‌دهی شده است که تمام داده‌های فروشگاه و آکادمی به‌سادگی از حالت محلی (`localStorage`) به بک‌اند واقعی (Java/Spring Boot، Node.js، Go، Python و غیره) متصل شوند.

---

## ۱. ساختار پکیج‌ها

```text
src/app/
├── domain/                       # هسته دامین و لایه دسترسی به داده (مستقل از UI)
│   ├── config.ts                 # سوییچ اصلی اتصال به بک‌اند (useBackendApi)
│   ├── site.config.ts            # تنظیمات برند، هدر، فوتر، تماس، آدرس و شبکه‌های اجتماعی (وایت‌لیبل)
│   ├── api/
│   │   └── endpoints.ts          # منبع واحد آدرس‌های REST API
│   ├── models/
│   │   └── commerce.models.ts    # مدل‌ها، DTOها و وضعیت‌های سفارش (ORDER_STATUS_META)
│   ├── ports/
│   │   └── repositories.ts       # اینترفیس‌ها و InjectionTokenهای مخازن
│   ├── seed/
│   │   └── fandogh.seed.ts       # داده‌های اولیه/دمو (کاملاً جدا از کامپوننت‌ها)
│   ├── adapters/
│   │   ├── local-store.adapters.ts   # پیاده‌سازی محلی با localStorage
│   │   └── http-store.adapters.ts    # پیاده‌سازی REST با HttpClient
│   └── providers.ts              # ثبت مخازن در DI بر اساس DOMAIN_CONFIG
│
├── core/                         # سرویس‌های زیرساختی اپلیکیشن
│   ├── api.ts                    # کلاینت HTTP پایه برای اندپوینت‌های داشبورد
│   ├── auth.ts                   # گاردهای requireAuth و redirectAuthenticated
│   ├── cart.service.ts           # وضعیت سبد خرید، علاقه‌مندی‌ها و کد تخفیف
│   ├── catalog.ts                # سرویس‌های داشبورد و ارتباط با بکند فعلی
│   └── fandogh-catalog.ts        # barrel سازگاری (re-export از domain)
│
├── shared/                       # اجزای مشترک بین صفحات
│   ├── date/
│   │   ├── jalali.ts             # تبدیل دقیق تقویم شمسی/میلادی بدون وابستگی خارجی
│   │   └── jalali.spec.ts        # تست‌های رندوم، سال کبیسه و منطقه زمانی
│   ├── formatting/
│   │   └── labels.ts             # فرمت‌دهی برچسب‌ها، تاریخ شمسی و اعداد
│   └── ui/                       # هدر، فوتر، دکمه آیکون، توست، کشوی سبد خرید و دیت‌پیکر شمسی
│
└── features/                     # ماژول‌های صفحه و کامپوننت‌های کوچک‌تر
    ├── shop/
    │   └── components/           # فیلترها، چیپ‌های فعال، کارت محصول، مودال + دیدگاه‌ها
    ├── courses/
    │   └── components/           # کارت دوره و مودال جزئیات دوره
    ├── checkout/
    │   ├── components/           # مراحل، نشانی، شیوه/زمان ارسال، پرداخت، خلاصه فاکتور
    │   ├── checkout.component.ts
    │   └── checkout-result.component.ts
    ├── orders/
    │   ├── components/           # تایم‌لاین و کارت جزئیات (لغو، مرجوعی، چاپ فاکتور)
    │   └── orders.component.ts
    ├── site/                     # صفحات فروشگاه، دوره‌ها، لندینگ و سبد خرید سروری
    ├── account/                  # حساب کاربری مشتری
    ├── auth/                     # صفحه ورود
    ├── dashboard/                # داشبورد مدیریت
    ├── workspace/                # فضاهای کاری آکادمی، فروش، محتوا
    ├── reports/                  # گزارش‌ها (مجهز به دیت‌پیکر شمسی)
    └── settings/                 # تنظیمات و ظاهر/تم‌ها
```

---

## ۲. روش اتصال به بک‌اند واقعی (تنها یک تغییر)

در فایل `src/app/domain/config.ts`:

```ts
export const DOMAIN_CONFIG = {
  useBackendApi: true, // ← از false به true تغییر دهید
  apiBaseUrl: '/api/v1',
  defaultSiteSlug: 'fandoq',
  currency: 'IRT' as const,
  vatRate: 0.1,
  freeShippingThreshold: 1_800_000
} as const;
```

در `src/app/domain/providers.ts` این پرچم باعث می‌شود به‌جای `Local*Adapter`، پیاده‌سازی‌های `Http*Adapter` تزریق شوند **بدون تغییر هیچ کامپوننت یا صفحه UI**.

در صورت تفاوت مسیرهای REST سرور، تنها فایل `src/app/domain/api/endpoints.ts` را ویرایش کنید.

---

## ۳. قرارداد تاریخ شمسی / میلادی

- **تاریخ تقویمی بدون ساعت** (مانند تاریخ پیشنهادی تحویل): به‌صورت رشته ISO با فرمت `YYYY-MM-DD` (میلادی، مستقل از منطقه زمانی) ذخیره و ارسال می‌شود.
- **زمان وقوع رویداد** (مانند `createdAt`، `paidAt`، `occurredAt`): به‌صورت ISO-8601 UTC ارسال و ذخیره می‌شود.
- **نمایش در UI**: تمام تاریخ‌ها از طریق `formatJalaliValue(value, 'date' | 'datetime')` در `src/app/shared/date/jalali.ts` با الگوریتم دقیق عدد صحیح Borkowski به شمسی تبدیل می‌شوند تا هیچ‌گاه اختلاف یک‌روزه (off-by-one) رخ ندهد.

---

## ۴. اصول نگهداری و بازبینی کد

- هیچ کامپوننتی نباید داده هاردکدشده یا تماس مستقیم `HttpClient` داشته باشد؛ تنها به `InjectionToken`های `domain/ports/repositories.ts` وابسته است.
- صفحات اصلی (Orchestrators) مثل `ShopComponent`، `CoursesComponent`، `CheckoutComponent` و `OrdersComponent` فقط وضعیت صفحه و ارتباط با مخازن را مدیریت می‌کنند و نمایش هر بخش به کامپوننت فرزند سپرده شده است.
- تمام استایل‌ها از توکن‌های CSS (مانند `--color-surface`، `--color-border`، `--color-primary`، `--radius-*`) استفاده می‌کنند و کلاس‌های جدید با پیشوند دامنه‌ای (`.ck-*`، `.ord-*`، `.fd-reviews-*`) نام‌گذاری شده‌اند.
- کلاس‌های چاپ فاکتور از `@media print` و `.ord-no-print` پشتیبانی می‌کنند.

---

## ۵. مسیرهای کلیدی فروشگاه و پنل

| مسیر | محافظ احراز هویت | توضیح |
|---|---|---|
| `/`, `/site/:slug` | عمومی | صفحه اصلی و معرفی آکادمی و فروشگاه |
| `/site/:slug/shop` | عمومی | فروشگاه با جستجو، فیلترها، مرتب‌سازی، جزئیات محصول و دیدگاه‌ها |
| `/site/:slug/courses` | عمومی | فهرست و فیلتر دوره‌های آموزشی |
| `/site/:slug/checkout` | عمومی | فرایند سه‌مرحله‌ای تسویه حساب (نشانی، ارسال شمسی، پرداخت و کد تخفیف) |
| `/site/:slug/checkout/result?order=CODE` | عمومی | نتیجه پرداخت، شبیه‌ساز درگاه شاپرک، ثبت فیش کارت‌به‌کارت و رسید چاپی |
| `/site/:slug/orders` | عمومی | پیگیری سفارش با کد رهگیری، سوابق، فیلتر وضعیت، لغو و مرجوعی |
| `/site/:slug/cart` | `requireAuth` | سبد خرید متصل به بک‌اند سروری |
| `/account` | `requireAuth` | حساب کاربری و پروفایل |
| `/admin`, `/workspace/:section`, `/settings`, `/settings/themes` | `requireAuth` | پنل مدیریت و تنظیمات |
