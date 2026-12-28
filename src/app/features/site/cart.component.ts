import {Component, computed, effect, inject, input, signal, untracked} from '@angular/core';
import {RouterLink} from '@angular/router';
import {PlatformApi, Row, errorMessage} from '../../core/api';
import {ThemeService} from '../../core/theme.service';

@Component({
    imports: [RouterLink],
    template: `
        <main class="public-portal cart-page" dir="rtl">
            <header class="portal-nav"><a class="portal-brand" [routerLink]="['/site', slug()]"><span
                    class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}
                <small>فروشگاه تجربه‌های خوب</small></span></a>
                <nav aria-label="منوی سایت"><a [routerLink]="['/site', slug()]">خانه</a><a
                        [routerLink]="['/site', slug(), 'courses']">دوره‌ها</a><a
                        [routerLink]="['/site', slug(), 'shop']">فروشگاه</a></nav>
                <a class="portal-login" routerLink="/account">حساب من <span>↗</span></a></header>
            <section class="cart-heading">
                <div><span class="portal-kicker">انتخاب‌های تو</span>
                    <h1>سبد خرید</h1>
                    <p>پیش از ثبت سفارش، تعداد و جمع خریدت را بررسی کن.</p></div>
                <a class="quiet-btn" [routerLink]="['/site', slug(), 'shop']">ادامهٔ خرید ←</a></section>
            @if (error()) {
                <div class="catalog-alert" role="alert">{{ error() }}</div>
            }
            @if (message()) {
                <div class="catalog-success" role="status">{{ message() }}</div>
            }
            @if (loading()) {
                <div class="catalog-loading" role="status">در حال دریافت سبد خرید…</div>
            }
            @if (!loading() && items().length) {
                <div class="cart-layout">
                    <section class="cart-items" aria-label="اقلام سبد خرید">
                        @for (item of items(); track item['productId']) {
                            <article class="cart-line">
                                <div class="cart-item-mark" aria-hidden="true">✳</div>
                                <div class="cart-line-copy">
                                    <strong>{{ item['name'] }}</strong><small>{{ item['variantLabel'] || item['unitName'] || item['sku'] }}</small><span>{{ money(unitPrice(item)) }} {{ currency(item['currency']) }}</span>
                                </div>
                                <label class="cart-quantity">تعداد<input type="number" min="0" step="0.001"
                                                                         [value]="item['quantity']"
                                                                         (change)="setQuantity(item,$any($event.target).value)"></label><strong
                                    class="cart-line-total">{{ money(lineTotal(item)) }}
                                <small>{{ currency(item['currency']) }}</small></strong>
                                <button class="cart-remove" (click)="setQuantity(item,0)" [disabled]="busy()"
                                        [attr.aria-label]="'حذف ' + item['name']">حذف
                                </button>
                            </article>
                        }
                    </section>
                    <aside class="cart-summary"><span class="portal-kicker">خلاصهٔ سفارش</span>
                        <h2>{{ items().length.toLocaleString('fa-IR') }} قلم</h2>
                        <div class="cart-summary-row"><span>جمع کالاها</span><strong>@if (mixedCurrencies()) {
                            چند واحد پول
                        } @else {
                            {{ money(total()) }} <small>{{ currency(items()[0]['currency']) }}</small>
                        }</strong></div>@if (mixedCurrencies()) {
                            <div class="catalog-alert" role="alert">برای ثبت سفارش، کالاها باید هم‌واحد پول باشند.</div>
                        }<p>اطلاعات تحویل را وارد کن تا سفارش با موجودی فروشگاه ثبت شود.</p><label class="cart-field">نام
                            و نام خانوادگی<input autocomplete="name" [value]="customerName()"
                                                 (input)="customerName.set($any($event.target).value)"></label><label
                                class="cart-field">شمارهٔ تماس<input type="tel" autocomplete="tel"
                                                                     [value]="customerPhone()"
                                                                     (input)="customerPhone.set($any($event.target).value)"></label><label
                                class="cart-field">نشانی تحویل<textarea rows="3" autocomplete="street-address"
                                                                        [value]="deliveryAddress()"
                                                                        (input)="deliveryAddress.set($any($event.target).value)"></textarea></label>
                        <button class="portal-primary"
                                [disabled]="busy() || mixedCurrencies() || !customerName().trim() || !customerPhone().trim() || !deliveryAddress().trim()"
                                (click)="checkout()">{{ busy() ? 'در حال ثبت…' : 'ثبت سفارش برای هماهنگی' }}
                            <span>←</span></button>
                        <small class="cart-summary-note">موجودی هنگام ثبت سفارش دوباره بررسی می‌شود. پرداخت پس از
                            هماهنگی انجام خواهد شد.</small></aside>
                </div>
            } @else if (!loading()) {
                <section class="cart-empty"><span>◇</span>
                    <h2>سبدت هنوز خالی است</h2>
                    <p>از فروشگاه ابزار و انتخاب موردنیازت را پیدا کن.</p><a class="portal-primary"
                                                                             [routerLink]="['/site', slug(), 'shop']">رفتن
                        به فروشگاه <span>←</span></a></section>
            }
            <footer class="portal-footer"><a class="portal-brand" [routerLink]="['/site', slug()]"><span
                    class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}
                <small>فروشگاه تجربه‌های خوب</small></span></a><a [routerLink]="['/site', slug(), 'shop']">بازگشت به
                فروشگاه ↗</a></footer>
        </main>
    `
})
export class CartComponent {
    slug = input.required<string>();
    private api = inject(PlatformApi);
    private theme = inject(ThemeService);
    siteName = signal('');
    items = signal<Row[]>([]);
    loading = signal(true);
    busy = signal(false);
    message = signal('');
    error = signal('');
    customerName = signal('');
    customerPhone = signal('');
    deliveryAddress = signal('');
    total = computed(() => this.items().reduce((sum, item) => sum + this.lineTotal(item), 0));
    mixedCurrencies = computed(() => new Set(this.items().map(item => item['currency'])).size > 1);

    constructor() {
        effect(() => {
            const slug = this.slug();
            untracked(() => this.api.publicSite(slug).subscribe({
                next: site => {
                    this.siteName.set(String(site['displayName'] ?? 'فندق'));
                    this.theme.applyPublic(site['themeJson'], site['primaryColor'], site['accentColor']);
                },
                error: () => this.error.set('اطلاعات فروشگاه دریافت نشد.')
            }));
        });
        this.load();
    }

    load() {
        this.loading.set(true);
        this.api.customerCart().subscribe({
            next: rows => {
                this.items.set(rows);
                this.loading.set(false);
            },
            error: error => {
                this.error.set(errorMessage(error));
                this.loading.set(false);
            }
        });
    }

    unitPrice(item: Row) {
        return Number(item['price'] ?? 0) - Number(item['discountAmount'] ?? 0);
    }

    lineTotal(item: Row) {
        return this.unitPrice(item) * Number(item['quantity'] ?? 0);
    }

    money(value: number) {
        return Number(value || 0).toLocaleString('fa-IR', {maximumFractionDigits: 2});
    }

    currency(value: unknown) {
        return value === 'IRR' ? 'ریال' : value === 'IRT' ? 'تومان' : String(value ?? '');
    }

    setQuantity(item: Row, raw: unknown) {
        const quantity = Number(raw);
        if (!Number.isFinite(quantity) || quantity < 0) {
            this.error.set('تعداد واردشده معتبر نیست.');
            return;
        }
        this.busy.set(true);
        this.error.set('');
        this.message.set('');
        this.api.send('PUT', `/portal/shop/cart/${encodeURIComponent(String(item['productId']))}`, {quantity}).subscribe({
            next: () => {
                this.busy.set(false);
                this.load();
            },
            error: error => {
                this.busy.set(false);
                this.error.set(errorMessage(error));
            }
        });
    }

    checkout() {
        this.busy.set(true);
        this.error.set('');
        this.message.set('');
        this.api.customerCheckout({
            requestId: crypto.randomUUID(),
            customerName: this.customerName().trim(),
            customerPhone: this.customerPhone().trim(),
            deliveryAddress: this.deliveryAddress().trim()
        }).subscribe({
            next: result => {
                this.busy.set(false);
                this.message.set(`سفارش ${String(result.id).slice(0, 8)} ثبت شد. برای هماهنگی پرداخت و ارسال، وضعیت را در حساب کاربری پیگیری کن.`);
                this.load();
            },
            error: error => {
                this.busy.set(false);
                this.error.set(errorMessage(error));
            }
        });
    }
}
