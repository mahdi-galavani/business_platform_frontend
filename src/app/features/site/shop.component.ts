import {Component, computed, effect, inject, input, signal, untracked} from '@angular/core';
import {Meta, Title} from '@angular/platform-browser';
import {RouterLink} from '@angular/router';
import {PlatformApi} from '../../core/api';

type Product = {
    id: string;
    name: string;
    category: string;
    type: string;
    price: number;
    oldPrice?: number;
    rating: string;
    reviews: number;
    badge?: string;
    art: string;
    description: string
};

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
                <a class="portal-login" routerLink="/login" [queryParams]="{returnUrl:'/account'}">حساب من
                    <span>↗</span></a>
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
                    <div class="sidebar-title"><span>دسته‌بندی</span><span>۰{{ categories.length }}</span></div>
                    <button class="category-option" [class.active]="category() === 'همه'" (click)="category.set('همه')">
                        <span>همهٔ محصولات</span><small>{{ products.length.toLocaleString('fa-IR') }}</small>
                    </button>@for (item of categories; track item.name) {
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
                            <option value="rating">محبوب‌ترین</option>
                        </select></label></div>
                    </div>
                    <div class="catalog-count">{{ filtered().length.toLocaleString('fa-IR') }} محصول <span>·</span>
                        ارسال سریع و بسته‌بندی هدیه
                    </div>
                    <div class="product-grid">@for (product of filtered(); track product.id) {
                        <article class="product-card">
                            <button class="product-art {{ product.art }}" (click)="selected.set(product)"
                                    [attr.aria-label]="'جزئیات ' + product.name"><span
                                    class="product-badge">{{ product.badge || product.type }}</span><span
                                    class="product-shape"></span><span
                                    class="product-art-label">{{ product.type }}</span><span class="product-quick">مشاهده جزئیات ↗</span>
                            </button>
                            <div class="product-info">
                                <div class="product-type">{{ product.category }} <span>★ {{ product.rating }}</span>
                                </div>
                                <button class="product-name" (click)="selected.set(product)">{{ product.name }}</button>
                                <p class="product-subtitle">{{ product.description }}</p>
                                <div class="product-card-bottom">
                                    <div>@if (product.oldPrice) {
                                        <del>{{ money(product.oldPrice) }}</del>
                                    }<strong>{{ money(product.price) }} <small>تومان</small></strong></div>
                                    <a class="product-buy" routerLink="/login" [queryParams]="{returnUrl:'/account'}"
                                       aria-label="ورود برای خرید محصول">خرید</a></div>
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
                                class="product-art-label">{{ product.type }}</span></div>
                        <div class="product-modal-info"><span class="portal-kicker">{{ product.category }}</span>
                            <h2>{{ product.name }}</h2>
                            <p>{{ product.description }} این محصول با انتخاب جزئیات کاربردی و کیفیت ساخت مناسب، برای
                                استفادهٔ روزمره طراحی شده است.</p>
                            <div class="modal-rating">★ {{ product.rating }}
                                <small>({{ product.reviews.toLocaleString('fa-IR') }} دیدگاه)</small></div>
                            <strong class="modal-price">{{ money(product.price) }} <small>تومان</small></strong><a
                                    class="portal-primary" routerLink="/login" [queryParams]="{returnUrl:'/account'}">ادامه
                                برای خرید <span>←</span></a></div>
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
    siteName = signal('');
    category = signal('همه');
    query = signal('');
    onlyDiscounted = signal(false);
    sort = signal('featured');
    selected = signal<Product | null>(null);

    constructor() {
        effect(() => {
            const slug = this.slug();
            untracked(() => this.api.publicSite(slug).subscribe({
                next: site => {
                    const name = String(site['displayName'] ?? 'فندق');
                    this.siteName.set(name);
                    this.title.setTitle(`${name} | فروشگاه`);
                    this.meta.updateTag({
                        name: 'description',
                        content: `محصولات و انتخاب‌های فروشگاه ${name} را ببینید و سفارش‌های خود را پیگیری کنید.`
                    });
                }
            }));
        });
    }

    categories = [
        {name: 'کتاب و نوشت‌افزار', count: 3}, {name: 'ابزار یادگیری', count: 2}, {
            name: 'هدیه و اکسسوری',
            count: 2
        }, {name: 'محصولات دیجیتال', count: 1}
    ];
    products: Product[] = [
        {
            id: 'p01',
            name: 'دفتر نقطه‌ای روزنگار',
            category: 'کتاب و نوشت‌افزار',
            type: 'کاغذ سنگی · ۱۶۰ برگ',
            price: 485000,
            oldPrice: 560000,
            rating: '۴٫۹',
            reviews: 84,
            badge: 'پرفروش',
            art: 'art-paper',
            description: 'دفتر نقطه‌ای با کاغذ کرم، جلد پارچه‌ای و بازشدن کامل برای نوشتن راحت.'
        },
        {
            id: 'p02',
            name: 'ست قلم‌نویسی آریا',
            category: 'کتاب و نوشت‌افزار',
            type: 'قلم و جوهر · هدیه‌ای',
            price: 890000,
            rating: '۴٫۸',
            reviews: 53,
            badge: 'انتخاب ویژه',
            art: 'art-pen',
            description: 'قلم خوش‌دست با نوک روان، همراه با جوهر و جعبهٔ نگهداری مینیمال.'
        },
        {
            id: 'p03',
            name: 'کیت ایده‌پردازی',
            category: 'ابزار یادگیری',
            type: 'کارت تمرین · ۵۴ عدد',
            price: 675000,
            rating: '۵٫۰',
            reviews: 37,
            art: 'art-cards',
            description: 'کارت‌های پرسش و تمرین برای بازکردن مسیر فکر و گفت‌وگو در کارگاه‌ها.'
        },
        {
            id: 'p04',
            name: 'پلنر هفتگی سپیدار',
            category: 'کتاب و نوشت‌افزار',
            type: 'برنامه‌ریزی · بدون تاریخ',
            price: 390000,
            oldPrice: 450000,
            rating: '۴٫۷',
            reviews: 61,
            badge: '۱۵٪ تخفیف',
            art: 'art-planner',
            description: 'پلنر بدون تاریخ برای برنامه‌ریزی هفتگی، مرور هدف‌ها و ثبت یادداشت‌ها.'
        },
        {
            id: 'p05',
            name: 'چراغ مطالعهٔ رومیزی',
            category: 'ابزار یادگیری',
            type: 'نور گرم · USB-C',
            price: 1240000,
            rating: '۴٫۸',
            reviews: 29,
            art: 'art-lamp',
            description: 'چراغ مطالعه با نور قابل تنظیم و طراحی جمع‌وجور برای میز کار و مطالعه.'
        },
        {
            id: 'p06',
            name: 'پک کارت‌های مکالمه',
            category: 'هدیه و اکسسوری',
            type: 'بستهٔ هدیه · ۳۶ کارت',
            price: 520000,
            rating: '۴٫۹',
            reviews: 44,
            art: 'art-gift',
            description: 'مجموعه‌ای از پرسش‌های کوتاه برای شروع گفت‌وگوهای تازه و صمیمی.'
        },
        {
            id: 'p07',
            name: 'قالب دیجیتال مسیر یادگیری',
            category: 'محصولات دیجیتال',
            type: 'دانلودی · PDF و Notion',
            price: 295000,
            rating: '۴٫۶',
            reviews: 22,
            art: 'art-digital',
            description: 'قالب قابل چاپ و دیجیتال برای ثبت هدف، برنامهٔ هفتگی و مرور پیشرفت.'
        },
        {
            id: 'p08',
            name: 'ماگ سرامیکی دست‌ساز',
            category: 'هدیه و اکسسوری',
            type: 'سرامیک · حجم ۳۲۰ ml',
            price: 740000,
            rating: '۴٫۹',
            reviews: 31,
            art: 'art-mug',
            description: 'ماگ سرامیکی با لعاب مات و فرم ساده؛ مناسب میز کار یا هدیهٔ روزمره.'
        }
    ];
    filtered = computed(() => {
        const text = this.query().trim().toLocaleLowerCase('fa');
        let rows = this.products.filter(p => (this.category() === 'همه' || p.category === this.category()) && (!this.onlyDiscounted() || !!p.oldPrice) && (!text || `${p.name} ${p.category} ${p.type}`.toLocaleLowerCase('fa').includes(text)));
        if (this.sort() === 'low') rows = [...rows].sort((a, b) => a.price - b.price);
        if (this.sort() === 'high') rows = [...rows].sort((a, b) => b.price - a.price);
        if (this.sort() === 'rating') rows = [...rows].sort((a, b) => this.ratingValue(b.rating) - this.ratingValue(a.rating));
        return rows;
    });

    money(value: number) {
        return value.toLocaleString('fa-IR');
    }

    private ratingValue(value: string) {
        return Number(value.replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace('٫', '.'));
    }
}
