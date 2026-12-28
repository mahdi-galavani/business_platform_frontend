import {Component, computed, effect, inject, input, signal, untracked} from '@angular/core';
import {Meta, Title} from '@angular/platform-browser';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {PlatformApi, PublicProduct, Row, errorMessage} from '../../core/api';
import {ThemeService} from '../../core/theme';
import {AuthSession} from '../../core/auth';

type Product = PublicProduct & { art: string; description: string; oldPrice?: number; };

@Component({
    imports: [RouterLink],
    template: `
        <main class="public-portal catalog-page shop-page" dir="rtl">
            <header class="portal-nav">
                <a class="portal-brand" [routerLink]="['/site', slug()]"><span
                        class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}<small>فروشگاه تجربه‌های خوب</small></span></a>
                <nav aria-label="منوی سایت"><a [routerLink]="['/site', slug()]">خانه</a><a
                        [routerLink]="['/site', slug(), 'courses']">دوره‌ها</a><a class="nav-current"
                                                                                  [routerLink]="['/site', slug(), 'shop']">فروشگاه</a><a
                        [routerLink]="['/site', slug()]" fragment="about">درباره ما</a><a
                        [routerLink]="['/site', slug()]" fragment="contact">تماس با ما</a></nav>
                <div class="portal-nav-actions"><a class="portal-login" routerLink="/login" [queryParams]="{returnUrl:'/account'}">حساب من <span>↗</span></a><a class="portal-cart" [routerLink]="auth.authenticated() ? ['/site', slug(), 'cart'] : ['/login']" [queryParams]="auth.authenticated() ? {} : {returnUrl:'/site/' + slug() + '/cart'}">سبد <b>{{ cartCount().toLocaleString('fa-IR') }}</b></a></div>
            </header>
            <section class="catalog-hero shop-catalog-hero">
                <div class="catalog-hero-text"><span class="portal-kicker">انتخاب‌شده با دقت</span>
                    <h1>فروشگاهِ<br><em>چیزهای دوست‌داشتنی</em></h1>
                    <p>ابزارهایی برای یادگیری، خلق‌کردن و ساختن لحظه‌های خوب.</p>
                    <div class="catalog-breadcrumb"><a [routerLink]="['/site', slug()]">خانه</a><span>›</span> فروشگاه
                    </div>
                </div>
                <div class="catalog-hero-art" aria-hidden="true">
                    <div class="shop-art-slab slab-back"></div>
                    <div class="shop-art-slab slab-front"><span>W</span><small>THE GOOD<br>THINGS</small><i>01 / 24</i>
                    </div>
                    <b>CURATED<br>WITH CARE</b></div>
            </section>
            <section class="catalog-layout">
                <aside class="catalog-sidebar">
                    <div class="sidebar-title"><span>دسته‌بندی</span><span>{{ categories().length.toLocaleString('fa-IR') }}</span></div>
                    <button class="category-option" [class.active]="category() === 'همه'" (click)="category.set('همه')">
                        <span>همهٔ محصولات</span><small>{{ products().length.toLocaleString('fa-IR') }}</small>
                    </button>@for (item of categories().slice(1); track item.name) {
                    <button class="category-option" [class.active]="category() === item.name"
                            (click)="category.set(item.name)">
                        <span>{{ item.name }}</span><small>{{ item.count.toLocaleString('fa-IR') }}</small></button>
                }
                    <div class="sidebar-divider"></div>
                    <span class="sidebar-caption">فیلترهای سریع</span><label class="check-option"><input type="checkbox"
                                                                                                         [checked]="onlyDiscounted()"
                                                                                                         (change)="onlyDiscounted.set(!onlyDiscounted())">
                    پیشنهادهای ویژه</label>
                    <div class="shop-side-note"><span>✦</span>
                        <p>انتخاب‌هایی برای مسیرهای معنادار.</p></div>
                </aside>
                <div class="catalog-results">
                    <div class="catalog-toolbar">
                        <div><span class="portal-kicker">مجموعهٔ فروشگاه</span>
                            <h2>{{ category() === 'همه' ? 'همهٔ انتخاب‌ها' : category() }}</h2></div>
                        <div class="catalog-tools"><label class="catalog-search"><span>⌕</span><input
                                aria-label="جست‌وجوی محصولات" placeholder="جست‌وجو در محصولات" [value]="query()"
                                (input)="query.set($any($event.target).value)"></label><label class="sort-select"><span>مرتب‌سازی</span><select
                                [value]="sort()" (change)="sort.set($any($event.target).value)">
                            <option value="featured">پیشنهاد ما</option>
                            <option value="low">ارزان‌ترین</option>
                            <option value="high">گران‌ترین</option>
                            <option value="name">نام محصول</option>
                        </select></label></div>
                    </div>
                    <div class="catalog-count">{{ filtered().length.toLocaleString('fa-IR') }} محصول <span>·</span>
                        قیمت و موجودی از کاتالوگ فروشگاه
                    </div>
                    @if (error()) { <div class="catalog-alert" role="alert">{{ error() }}</div> }
                    @if (message()) { <div class="catalog-success" role="status">{{ message() }}</div> }
                    @if (loading()) { <div class="catalog-loading" role="status">در حال دریافت محصولات…</div> }
                    <div class="product-grid">@for (product of filtered(); track product.id) {
                        <article class="product-card">
                            <button class="product-art {{ product.art }}" (click)="selected.set(product)"
                                    [attr.aria-label]="'جزئیات ' + product.name"><span
                                    class="product-badge">{{ product.discountAmount > 0 ? 'تخفیف' : product.availableQuantity > 0 ? 'موجود' : 'ناموجود' }}</span><span
                                    class="product-shape"></span><span
                                    class="product-art-label">{{ product.variantLabel || product.unitName }}</span><span class="product-quick">مشاهده جزئیات ↗</span>
                            </button>
                            <div class="product-info">
                                <div class="product-type">{{ product.category || 'محصول' }} <span>{{ product.availableQuantity > 0 ? 'موجود' : 'ناموجود' }}</span>
                                </div>
                                <button class="product-name" (click)="selected.set(product)">{{ product.name }}</button>
                                <p class="product-subtitle">{{ product.description }}</p>
                                <div class="product-card-bottom">
                                    <div>@if (product.oldPrice) {
                                        <del>{{ money(product.oldPrice) }}</del>
                                    }<strong>{{ money(product.price) }} <small>{{ currency(product.currency) }}</small></strong></div>
                                    <button class="product-buy" [disabled]="product.availableQuantity <= 0 || busyProduct() === product.id" (click)="addToCart(product)" [attr.aria-label]="'افزودن ' + product.name + ' به سبد'">{{ busyProduct() === product.id ? '…' : 'افزودن به سبد' }}</button></div>
                            </div>
                        </article>
                    } @empty {
                        <div class="catalog-empty"><span>⌕</span>
                            <h3>چیزی پیدا نشد</h3>
                            <p>عبارت جست‌وجو یا دسته‌بندی را تغییر بده.</p>
                            <button class="catalog-reset"
                                    (click)="query.set('');category.set('همه');onlyDiscounted.set(false)">پاک‌کردن
                                فیلترها
                            </button>
                        </div>
                    }</div>
                    <div class="catalog-promise"><span>✧</span>
                        <div><strong>با خیال آسوده انتخاب کن</strong><small>پشتیبانی همراه سفارش، از انتخاب تا
                            تحویل</small></div>
                        <a routerLink="/login" [queryParams]="{returnUrl:'/account'}">پیگیری سفارش‌ها ↗</a></div>
                </div>
            </section>
            <footer class="portal-footer"><a class="portal-brand" [routerLink]="['/site', slug()]"><span
                    class="portal-mark">W</span><span>{{ siteName() || 'فندق' }}
                <small>فروشگاه تجربه‌های خوب</small></span></a><span>انتخاب‌های سنجیده، برای هر روز.</span><a
                    [routerLink]="['/site', slug()]">بازگشت به خانه ↗</a></footer>
            @if (selected(); as product) {
                <div class="product-modal-back" (click)="selected.set(null)">
                    <section class="product-modal" role="dialog" aria-modal="true" [attr.aria-label]="product.name"
                             (click)="$event.stopPropagation()">
                        <button class="product-modal-close" aria-label="بستن" (click)="selected.set(null)">×</button>
                        <div class="product-modal-art product-art {{ product.art }}"><span class="product-shape"></span><span
                                class="product-art-label">{{ product.variantLabel || product.unitName }}</span></div>
                        <div class="product-modal-info"><span class="portal-kicker">{{ product.category }}</span>
                            <h2>{{ product.name }}</h2>
                            <p>{{ product.description }} <span>{{ product.variantLabel || product.unitName }}</span></p>
                            <div class="modal-rating">{{ product.availableQuantity > 0 ? 'موجود در انبار' : 'ناموجود' }}
                                @if (product.availableQuantity > 0) { <small>· تعداد قابل سفارش: {{ product.availableQuantity.toLocaleString('fa-IR') }}</small> }
                            </div>
                            <strong class="modal-price">{{ money(product.price) }} <small>{{ currency(product.currency) }}</small></strong><button class="portal-primary" [disabled]="product.availableQuantity <= 0 || busyProduct() === product.id" (click)="addToCart(product)">{{ busyProduct() === product.id ? 'در حال افزودن…' : 'افزودن به سبد' }} <span>←</span></button></div>
                    </section>
                </div>
            }
        </main>
    `
})
export class ShopComponent {
    slug = input.required<string>();
    private api = inject(PlatformApi);
    private title = inject(Title);
    private meta = inject(Meta);
    private themes = inject(ThemeService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private authSession = inject(AuthSession);
    auth = this.authSession;
    siteName = signal('');
    category = signal('همه');
    query = signal('');
    onlyDiscounted = signal(false);
    sort = signal('featured');
    selected = signal<Product | null>(null);
    cartCount = signal(0);
    message = signal('');
    busyProduct = signal('');
    pendingProductId = signal('');

    constructor() {
        effect(() => {
            const slug = this.slug();
            untracked(() => this.api.publicSite(slug).subscribe({
                next: site => {
                    const name = String(site['displayName'] ?? 'فندق');
                    this.siteName.set(name);
                    this.themes.applyPublic(site['themeJson'], site['primaryColor'], site['accentColor']);
                    this.title.setTitle(`${name} | فروشگاه`);
                    this.meta.updateTag({
                        name: 'description',
                        content: `محصولات و انتخاب‌های فروشگاه ${name} را ببینید و سفارش‌های خود را پیگیری کنید.`
                    });
                    this.loading.set(true);
                    this.error.set('');
                    this.api.publicProducts(slug).subscribe({
                        next: rows => { this.products.set(rows.map((row, index) => this.toProduct(row, index))); this.loading.set(false); },
                        error: () => { this.products.set([]); this.error.set('فهرست محصولات در دسترس نیست. لطفاً کمی بعد دوباره تلاش کنید.'); this.loading.set(false); }
                    });
                    if (this.authSession.authenticated()) this.loadCart();
                }
            }));
        });
        this.route.queryParamMap.subscribe(params => this.pendingProductId.set(params.get('addProductId') ?? ''));
        effect(() => {
            const id = this.pendingProductId();
            const product = this.products().find(item => item.id === id);
            if (id && product && this.authSession.authenticated()) {
                untracked(() => { this.pendingProductId.set(''); this.addToCart(product); });
            }
        });
    }

    products = signal<Product[]>([]);
    loading = signal(false);
    error = signal('');
    categories = computed(() => {
        const counts = new Map<string, number>();
        for (const product of this.products()) {
            const name = product.category || 'سایر محصولات';
            counts.set(name, (counts.get(name) ?? 0) + 1);
        }
        return [{name: 'همه', count: this.products().length}, ...[...counts].sort(([a],[b]) => a.localeCompare(b, 'fa')).map(([name,count]) => ({name,count}))];
    });
    filtered = computed(() => {
        const text = this.query().trim().toLocaleLowerCase('fa');
        let rows = this.products().filter(p => (this.category() === 'همه' || (p.category || 'سایر محصولات') === this.category())
            && (!this.onlyDiscounted() || Number(p.oldPrice ?? 0) > 0)
            && (!text || `${p.name} ${p.category ?? ''} ${p.variantLabel ?? ''} ${p.unitName}`.toLocaleLowerCase('fa').includes(text)));
        if (this.sort() === 'low') rows = [...rows].sort((a,b) => a.price-b.price);
        if (this.sort() === 'high') rows = [...rows].sort((a,b) => b.price-a.price);
        if (this.sort() === 'name') rows = [...rows].sort((a,b) => a.name.localeCompare(b.name, 'fa'));
        return rows;
    });
    money(value: number) { return Number(value || 0).toLocaleString('fa-IR'); }
    currency(value: string) { return value === 'IRR' ? 'ریال' : value === 'IRT' ? 'تومان' : value; }
    private toProduct(row: PublicProduct, index: number): Product {
        const original = Number(row.price || 0);
        const discount = Number(row.discountAmount || 0);
        const art = ['art-paper','art-pen','art-cards','art-planner','art-lamp','art-gift','art-digital','art-mug'][index % 8];
        return {...row, art, oldPrice: discount > 0 ? original : undefined, price: original - discount,
            description: row.variantLabel ? `${row.variantLabel} · ${row.unitName}` : `واحد فروش: ${row.unitName}`};
    }

    private loadCart() {
        this.api.customerCart().subscribe({next: rows => this.cartCount.set(rows.reduce((sum,row) => sum + Number(row['quantity'] ?? 0),0)),error:()=>{}});
    }

    addToCart(product: Product) {
        this.message.set('');
        if (!this.authSession.authenticated()) {
            void this.router.navigate(['/login'], {queryParams:{returnUrl:`/site/${this.slug()}/shop?addProductId=${product.id}`}});
            return;
        }
        if (this.busyProduct()) return;
        this.busyProduct.set(product.id);
        this.api.customerCart().subscribe({
            next: rows => {
                const current = Number(rows.find(row => row['productId'] === product.id)?.['quantity'] ?? 0);
                this.api.send('PUT', `/portal/shop/cart/${encodeURIComponent(product.id)}`, {quantity:current + 1}).subscribe({
                    next:()=>{this.busyProduct.set('');this.message.set('محصول به سبد خرید اضافه شد.');this.selected.set(null);this.loadCart();},
                    error:e=>{this.busyProduct.set('');this.message.set(errorMessage(e));}
                });
            },
            error:e=>{this.busyProduct.set('');this.message.set(errorMessage(e));}
        });
    }

}
