import {Component, computed, effect, inject, input, signal, untracked} from '@angular/core';
import {RouterLink} from '@angular/router';
import {PlatformApi, Row, errorMessage} from '../../core/api';
import {ThemeService} from '../../core/theme.service';

@Component({
    imports: [RouterLink],
    templateUrl: './cart.component.html'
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
