# مشخصات فنی بک‌اند و API فروشگاه و آکادمی فندق (BACKEND_API_SPEC)

> این سند طرح اولیه است. برای مسیرهای فعلی، روش‌های پرداخت و کلاس‌های منتشرشده [قرارداد اجرایی](STOREFRONT.md) را بخوانید. مرجع دیتابیس، مهاجرت‌های MySQL بک‌اند است.

این مستند قرارداد کامل بین فرانت‌اند فندق و بک‌اند (مناسب برای پیاده‌سازی با **Java/Spring Boot**، **Node.js/NestJS**، **Go** یا **Python/FastAPI**) را مشخص می‌کند. هر توسعه‌دهنده یا ایجنت می‌تواند مستقیماً از روی این فایل مدل دیتابیس، اندپوینت‌ها، منطق مالی و ماشین وضعیت سفارش را طراحی و پیاده‌سازی کند.

---

## ۱. قراردادهای عمومی

- **آدرس پایه (Base URL):** `/api/v1`
- **فرمت داده:** `application/json; charset=utf-8`
- **واحد پولی:** `IRT` (تومان). سرور باید تمام مبالغ را به‌صورت عدد صحیح (`BIGINT`) ذخیره و محاسبه کند.
- **احراز هویت:** اندپوینت‌های `/tenant/portal/*` با هدر `Authorization: Bearer <JWT>` محافظت می‌شوند.
- **Idempotency:** اندپوینت ثبت سفارش (`POST /tenant/portal/shop/checkout`) فیلد `requestId` (یا هدر `Idempotency-Key`) را می‌پذیرد تا در صورت ارسال تکراری، همان سفارش قبلی برگردانده شود و سفارش دوباره ساخته نشود.
- **ساختار استاندارد خطا (۴xx / ۵xx):**

```json
{
  "code": "COUPON_MIN_NOT_MET",
  "message": "حداقل مبلغ خرید برای این کد ۱٬۵۰۰٬۰۰۰ تومان است.",
  "details": { "minSubtotal": 1500000, "currentSubtotal": 920000 },
  "timestamp": "2026-12-28T10:15:30Z"
}
```

- **قرارداد تاریخ:**
  - تاریخ تقویمی (`requestedDeliveryDate`): `YYYY-MM-DD` (Gregorian ISO)
  - Timestampها (`createdAt`, `updatedAt`, `paidAt`, `occurredAt`): ISO-8601 UTC

---

## ۲. فهرست کامل اندپوینت‌ها

### ۲.۱. کاتالوگ عمومی فروشگاه و آکادمی

| متد | مسیر | توضیح |
|---|---|---|
| `GET` | `/public/{slug}` | اطلاعات پایه برند و تنظیمات عمومی سایت |
| `GET` | `/public/{slug}/pages` | فهرست صفحات محتوایی |
| `GET` | `/public/{slug}/products` | فهرست محصولات (`?category=&q=&inStock=`) |
| `GET` | `/public/{slug}/products/{id}` | جزئیات کامل محصول به همراه مشخصات و تنوع‌ها |
| `GET` | `/public/{slug}/products/{id}/reviews` | فهرست دیدگاه‌های خریداران محصول |
| `POST` | `/public/{slug}/products/{id}/reviews` | ثبت دیدگاه جدید (در محیط عملیاتی: احراز خریدار واقعی و بررسی `verifiedPurchase`) |
| `GET` | `/public/{slug}/courses` | فهرست دوره‌های آموزشی |
| `GET` | `/public/{slug}/courses/{id}` | جزئیات دوره و سرفصل‌ها |
| `GET` | `/public/{slug}/articles` | یادداشت‌های آموزشی و مجله |
| `GET` | `/public/{slug}/testimonials` | نظرات هنرجویان و مشتریان |

**نمونه پاسخ `POST /public/{slug}/products/{id}/reviews`:**
```json
// Request
{ "authorName": "مریم کریمی", "rating": 5, "comment": "عطر و تازگی فوق‌العاده بود." }

// Response 201 Created
{
  "id": "rev-1735399201",
  "productId": "fdg-p-01",
  "authorName": "مریم کریمی",
  "rating": 5,
  "comment": "عطر و تازگی فوق‌العاده بود.",
  "createdAt": "2026-12-28T10:15:30Z",
  "verifiedPurchase": false
}
```

---

### ۲.۲. روش‌های ارسال، پرداخت و کد تخفیف

| متد | مسیر | توضیح |
|---|---|---|
| `GET` | `/public/shipping/methods` | روش‌های فعال ارسال، هزینه پایه، آستانه ارسال رایگان و بازه‌های زمانی |
| `GET` | `/public/payments/methods` | روش‌های فعال پرداخت (درگاه شاپرک، کارت‌به‌کارت، پرداخت در محل) و اطلاعات حساب کارگاه |
| `POST` | `/tenant/portal/shop/coupons/validate` | اعتبارسنجی کد تخفیف بر اساس سبد فعلی |

**نمونه `POST /tenant/portal/shop/coupons/validate`:**
```json
// Request
{ "code": "FANDOGH10", "subtotal": 1200000 }

// Response 200 OK
{
  "valid": true,
  "code": "FANDOGH10",
  "discountAmount": 120000,
  "freeShipping": false,
  "message": "تخفیف ۱۰٪ ویژه سفارش‌های بالای ۵۰۰ هزار تومان"
}
```

**کدهای نمونه برای seed اولیه:**
- `FANDOGH10`: ۱۰٪ تخفیف (سقف ۲۵۰٬۰۰۰ تومان)، حداقل خرید ۵۰۰٬۰۰۰ تومان
- `WELCOME150`: ۱۵۰٬۰۰۰ تومان تخفیف ثابت، حداقل خرید ۱٬۰۰۰٬۰۰۰ تومان
- `FREESHIP`: ارسال رایگان، حداقل خرید ۴۰۰٬۰۰۰ تومان

---

### ۲.۳. مدیریت نشانی‌های مشتری

| متد | مسیر | توضیح |
|---|---|---|
| `GET` | `/tenant/portal/account/addresses` | فهرست نشانی‌های ذخیره‌شده کاربر |
| `POST` | `/tenant/portal/account/addresses` | ایجاد نشانی جدید (اگر `isDefault=true`، سایر نشانی‌ها `false` شوند) |
| `PUT` | `/tenant/portal/account/addresses/{id}` | ویرایش نشانی |
| `DELETE` | `/tenant/portal/account/addresses/{id}` | حذف نشانی |

---

### ۲.۴. قیمت‌گذاری، تسویه حساب و ثبت سفارش

| متد | مسیر | توضیح |
|---|---|---|
| `POST` | `/tenant/portal/shop/checkout/quote` | محاسبه پیش‌فاکتور معتبر سمت سرور (جمع، تخفیف، ارسال، ۱۰٪ مالیات، نهایی) |
| `POST` | `/tenant/portal/shop/checkout` | ثبت نهایی سفارش با `requestId`، کسر موجودی به‌صورت تراکنشی و ایجاد رکورد پرداخت |

> **قانون حیاتی امنیتی:** سرور هرگز نباید قیمت کالا (`unitPrice`)، تخفیف، هزینه ارسال یا مالیات ارسالی از کلاینت را بپذیرد؛ همیشه قیمت و موجودی را از جدول `products` و قوانین کوپن/ارسال دوباره محاسبه کنید.

**فرمول استاندارد محاسبه (`PricingBreakdown`):**
```text
subtotal      = SUM(product.price * item.quantity)
productSavings= SUM(MAX(0, product.old_price - product.price) * item.quantity)
couponDiscount= evaluated server-side from coupons table
shippingFee   = (coupon.freeShipping || subtotal >= shippingMethod.freeOver) ? 0 : shippingMethod.baseFee
taxableBase   = MAX(0, subtotal - couponDiscount)
taxAmount     = ROUND(taxableBase * 0.10)
total         = taxableBase + shippingFee + taxAmount
```

**نمونه `POST /tenant/portal/shop/checkout`:**
```json
// Request
{
  "requestId": "9f3b8c04-7d3c-4f29-9c2a-1e89b44a0011",
  "items": [
    {
      "productId": "fdg-p-01",
      "name": "شکلات تلخ بلژیکی ۷۰٪",
      "category": "مواد اولیه",
      "variant": "بسته ۵۰۰ گرمی",
      "unitPrice": 680000,
      "quantity": 2,
      "lineTotal": 1360000
    }
  ],
  "address": {
    "id": "addr-1",
    "label": "کارگاه",
    "recipientName": "سارا مرادی",
    "phone": "09120000000",
    "province": "تهران",
    "city": "تهران",
    "streetAddress": "خیابان ولیعصر، پلاک ۱۲۰",
    "postalCode": "1998714521"
  },
  "shippingMethodId": "ship-tehran-express",
  "requestedDeliveryDate": "2026-12-29",
  "timeSlot": "۱۰ تا ۱۴",
  "paymentMethodId": "pay-shaparak",
  "couponCode": "FANDOGH10",
  "note": "لطفاً بسته‌بندی ضدحرارت شود."
}
```

پاسخ (`201 Created`): شیء کامل `Order` شامل `orderCode` (مثل `FDG-1405-1042`)، `status`، `pricing`، `payment`، `shipping` و `timeline`.

---

### ۲.۵. پرداخت اینترنتی، کارت‌به‌کارت و تأیید

| متد | مسیر | توضیح |
|---|---|---|
| `POST` | `/tenant/portal/payments/{orderCode}/initiate` | ایجاد توکن/آدرس redirect درگاه شاپرک (Zarinpal / Sadad / Mellat) |
| `POST` | `/tenant/portal/payments/verify` | تأیید تراکنش پس از بازگشت از درگاه یا ثبت فیش کارت‌به‌کارت |
| `POST` | `/tenant/portal/payments/{orderCode}/bank-receipt` | ثبت کد پیگیری یا رسید واریز کارت‌به‌کارت (`outcome: AWAITING_VERIFICATION`) |

**نمونه `POST /tenant/portal/payments/verify`:**
```json
// Request (درگاه آنلاین)
{ "orderCode": "FDG-1405-1042", "outcome": "PAID" }

// Request (کارت‌به‌کارت)
{ "orderCode": "FDG-1405-1042", "outcome": "AWAITING_VERIFICATION", "bankTrackingCode": "98451236" }
```

---

### ۲.۶. سوابق، پیگیری عمومی، لغو و مرجوعی

| متد | مسیر | توضیح |
|---|---|---|
| `GET` | `/tenant/portal/shop/orders` | فهرست سفارش‌های کاربر جاری (مرتب‌شده بر اساس `createdAt DESC`) |
| `GET` | `/tenant/portal/shop/orders/{orderCode}` | جزئیات کامل یک سفارش متعلق به کاربر |
| `GET` | `/public/orders/track/{orderCode}` | استعلام عمومی وضعیت و تایم‌لاین (بدون افشای کامل آدرس/تلفن برای حریم خصوصی) |
| `POST` | `/tenant/portal/shop/orders/{orderCode}/cancel` | لغو سفارش با `{ "reason": "..." }` + بازگرداندن موجودی انبار |
| `POST` | `/tenant/portal/shop/orders/{orderCode}/returns` | ثبت درخواست مرجوعی (فقط در وضعیت `DELIVERED` و ظرف ۷ روز) |

---

## ۳. ماشین وضعیت سفارش (Order State Machine)

```text
  [ثبت سفارش - آنلاین / کارت‌به‌کارت] ──► PENDING_PAYMENT
  [ثبت سفارش - پرداخت در محل (COD)]   ──► PREPARING

  PENDING_PAYMENT       ──(تأیید درگاه)──────────────► PAID
  PENDING_PAYMENT       ──(ثبت فیش کارت‌به‌کارت)──────► AWAITING_VERIFICATION
  AWAITING_VERIFICATION ──(تأیید حسابداری)───────────► PAID
  PAID                  ──(تأیید انبار)──────────────► PREPARING
  PREPARING             ──(تحویل به پیک / پست)──────► SHIPPED
  SHIPPED               ──(تحویل به گیرنده)──────────► DELIVERED

  لغو مشتری مجاز از وضعیت‌ها: PENDING_PAYMENT, AWAITING_VERIFICATION, PAID, PREPARING ──► CANCELLED
  مرجوعی مجاز از وضعیت: DELIVERED ──► RETURN_REQUESTED ──(تأیید و عودت وجه)──► RETURNED
```

هر تغییر وضعیت باید یک ردیف جدید در `order_timeline_events` ثبت کند و به‌صورت تراکنشی (`@Transactional`) همراه با به‌روزرسانی `orders.status` انجام شود.

---

## ۴. طرح پیشنهادی دیتابیس (PostgreSQL DDL)

```sql
CREATE TABLE products (
  id              VARCHAR(64) PRIMARY KEY,
  site_slug       VARCHAR(64) NOT NULL,
  sku             VARCHAR(64) UNIQUE,
  name            VARCHAR(200) NOT NULL,
  category        VARCHAR(100) NOT NULL,
  subtitle        VARCHAR(255),
  type            VARCHAR(100),
  price           BIGINT NOT NULL CHECK (price >= 0),
  old_price       BIGINT CHECK (old_price IS NULL OR old_price >= price),
  stock_count     INT NOT NULL DEFAULT 0 CHECK (stock_count >= 0),
  in_stock        BOOLEAN NOT NULL DEFAULT TRUE,
  image_url       TEXT,
  specs_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
  benefits_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
  description     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_variants (
  id              VARCHAR(64) PRIMARY KEY,
  product_id      VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label           VARCHAR(120) NOT NULL,
  price_delta     BIGINT NOT NULL DEFAULT 0,
  stock_count     INT NOT NULL DEFAULT 0
);

CREATE TABLE product_reviews (
  id                VARCHAR(64) PRIMARY KEY,
  product_id        VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id           VARCHAR(64),
  author_name       VARCHAR(120) NOT NULL,
  rating            SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment           TEXT NOT NULL,
  verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE courses (
  id              VARCHAR(64) PRIMARY KEY,
  site_slug       VARCHAR(64) NOT NULL,
  code            VARCHAR(40) UNIQUE NOT NULL,
  title           VARCHAR(200) NOT NULL,
  category        VARCHAR(100) NOT NULL,
  level           VARCHAR(40) NOT NULL,
  format          VARCHAR(40) NOT NULL,
  hours           INT NOT NULL,
  lessons         INT NOT NULL,
  price           BIGINT NOT NULL,
  old_price       BIGINT,
  instructor      VARCHAR(120) NOT NULL,
  next_cohort     VARCHAR(100),
  syllabus_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
  summary         TEXT
);

CREATE TABLE addresses (
  id              VARCHAR(64) PRIMARY KEY,
  user_id         VARCHAR(64) NOT NULL,
  label           VARCHAR(80) NOT NULL,
  recipient_name  VARCHAR(120) NOT NULL,
  phone           VARCHAR(24) NOT NULL,
  province        VARCHAR(80) NOT NULL,
  city            VARCHAR(80) NOT NULL,
  street_address  TEXT NOT NULL,
  postal_code     VARCHAR(20) NOT NULL,
  note            TEXT,
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE shipping_methods (
  id                    VARCHAR(64) PRIMARY KEY,
  code                  VARCHAR(40) UNIQUE NOT NULL,
  title                 VARCHAR(120) NOT NULL,
  description           TEXT,
  eta_label             VARCHAR(100),
  base_fee              BIGINT NOT NULL DEFAULT 0,
  free_over             BIGINT,
  requires_date_slot    BOOLEAN NOT NULL DEFAULT FALSE,
  time_slots_json       JSONB NOT NULL DEFAULT '[]'::jsonb,
  active                BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE payment_methods (
  id                VARCHAR(64) PRIMARY KEY,
  code              VARCHAR(40) UNIQUE NOT NULL,
  title             VARCHAR(120) NOT NULL,
  description       TEXT,
  badge             VARCHAR(60),
  bank_details_json JSONB,
  active            BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE coupons (
  code            VARCHAR(40) PRIMARY KEY,
  title           VARCHAR(160) NOT NULL,
  type            VARCHAR(20) NOT NULL CHECK (type IN ('percent', 'fixed', 'free_shipping')),
  value           BIGINT NOT NULL CHECK (value >= 0),
  min_subtotal    BIGINT NOT NULL DEFAULT 0,
  max_discount    BIGINT,
  usage_limit     INT,
  used_count      INT NOT NULL DEFAULT 0,
  expires_at      TIMESTAMPTZ,
  active          BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
  id                      VARCHAR(64) PRIMARY KEY,
  request_id              VARCHAR(128) UNIQUE NOT NULL,
  order_code              VARCHAR(40) UNIQUE NOT NULL,
  user_id                 VARCHAR(64),
  status                  VARCHAR(40) NOT NULL,
  shipping_method_id      VARCHAR(64) NOT NULL REFERENCES shipping_methods(id),
  requested_delivery_date DATE,
  time_slot               VARCHAR(60),
  tracking_number         VARCHAR(80),
  address_snapshot_json   JSONB NOT NULL,
  subtotal                BIGINT NOT NULL,
  product_savings         BIGINT NOT NULL DEFAULT 0,
  coupon_code             VARCHAR(40) REFERENCES coupons(code),
  coupon_discount         BIGINT NOT NULL DEFAULT 0,
  shipping_fee            BIGINT NOT NULL DEFAULT 0,
  tax_amount              BIGINT NOT NULL DEFAULT 0,
  total                   BIGINT NOT NULL,
  currency                VARCHAR(8) NOT NULL DEFAULT 'IRT',
  note                    TEXT,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id              BIGSERIAL PRIMARY KEY,
  order_id        VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id      VARCHAR(64) NOT NULL REFERENCES products(id),
  name_snapshot   VARCHAR(200) NOT NULL,
  category        VARCHAR(100),
  variant         VARCHAR(120),
  unit_price      BIGINT NOT NULL,
  old_price       BIGINT,
  quantity        INT NOT NULL CHECK (quantity > 0),
  line_total      BIGINT NOT NULL
);

CREATE TABLE payment_transactions (
  id                  VARCHAR(64) PRIMARY KEY,
  order_id            VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method_code         VARCHAR(40) NOT NULL,
  status              VARCHAR(40) NOT NULL,
  amount              BIGINT NOT NULL,
  reference_code      VARCHAR(120),
  bank_tracking_code  VARCHAR(120),
  gateway_payload     JSONB,
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_timeline_events (
  id              VARCHAR(64) PRIMARY KEY,
  order_id        VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status          VARCHAR(40) NOT NULL,
  title           VARCHAR(160) NOT NULL,
  description     TEXT,
  occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE return_requests (
  id              VARCHAR(64) PRIMARY KEY,
  order_id        VARCHAR(64) NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  reason          VARCHAR(160) NOT NULL,
  description     TEXT NOT NULL,
  status          VARCHAR(40) NOT NULL DEFAULT 'SUBMITTED',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_created ON orders(user_id, created_at DESC);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_reviews_product ON product_reviews(product_id, created_at DESC);
```

---

## ۵. چک‌لیست امنیت، همزمانی و کیفیت در پیاده‌سازی بک‌اند

1. **محاسبه مجدد سمت سرور:** مبالغ، مالیات، هزینه ارسال و تخفیف کوپن را فقط سرور محاسبه کند.
2. **قفل موجودی انبار (Concurrency):** هنگام ثبت سفارش از `SELECT ... FOR UPDATE` یا `UPDATE products SET stock_count = stock_count - :qty WHERE id = :id AND stock_count >= :qty` استفاده کنید.
3. **جلوگیری از سفارش تکراری:** قید `UNIQUE` روی `orders.request_id` تعریف شود.
4. **صحت بازگشت از درگاه:** مبلغ و `reference_code` بازگشتی از شاپرک را با `payment_transactions` تطبیق دهید و هرگز به وضعیت ارسالی از فرانت‌اند برای پرداخت واقعی اعتماد نکنید.
5. **کنترل دسترسی (Authorization):** کاربر فقط باید سفارش‌ها و نشانی‌های متعلق به `user_id` خودش را بخواند یا لغو کند. اندپوینت عمومی `track` فقط اطلاعات غیرحساس را برگرداند.
6. **تراکنش‌های اتمیک:** ثبت سفارش، کسر موجودی، مصرف کوپن و درج اولین رویداد تایم‌لاین در یک تراکنش دیتابیس انجام شود.
