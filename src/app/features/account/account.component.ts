import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { ORDER_STATUS_META, Order, OrderStatus } from '../../domain/models/commerce.models';
import { ORDER_REPOSITORY } from '../../domain/ports/repositories';
import { SiteConfigService } from '../../domain/site.config';
import { formatJalaliValue } from '../../shared/date/jalali';
import { IconComponent } from '../../shared/ui/icon.component';
import { StatusIndicatorComponent, StatusTone } from '../../shared/ui/status-indicator/status-indicator.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';

@Component({
  selector: 'app-account',
  imports: [FormsModule, RouterLink, PortalHeaderComponent, PortalFooterComponent, IconComponent, StatusIndicatorComponent],
  template: `
    <div class="fd-page" dir="rtl">
      <app-portal-header [slug]="slug()" active="home"/>

      <main class="fd-container account-shell">
        <section class="account-welcome">
          <div>
            <span class="eyebrow light">حساب کاربری</span>
            <h1>خوش برگشتی{{ name() ? '، ' + name() : '' }}</h1>
            <p>سفارش‌های فروشگاه، اطلاعات پروفایل و مسیر آموزشی خود را از این بخش دنبال کنید.</p>
          </div>
          <div class="account-welcome-actions">
            <a class="account-shop-link" [routerLink]="['/site', slug(), 'shop']">بازدید از فروشگاه</a>
            <button type="button" class="account-logout-btn" (click)="logout()">خروج از حساب</button>
          </div>
        </section>

        @if (error()) {
          <div class="notice" role="alert">{{ error() }}</div>
        }
        @if (message()) {
          <div class="success" role="status">{{ message() }}</div>
        }

        <div class="account-grid">
          <section class="panel account-panel">
            <div class="panel-heading">
              <div>
                <span class="eyebrow">حساب من</span>
                <h2>اطلاعات پروفایل</h2>
              </div>
              @if (!editing()) {
                <button type="button" class="quiet-btn" (click)="startEdit()" [disabled]="!profile()">ویرایش اطلاعات</button>
              }
            </div>
            @if (editing()) {
              <form class="account-form" (ngSubmit)="saveProfile()" #profileForm="ngForm" novalidate>
                <div class="account-form-grid">
                  <label>
                    نام
                    <input name="firstName" [(ngModel)]="editModel.firstName" required maxlength="100">
                  </label>
                  <label>
                    نام خانوادگی
                    <input name="lastName" [(ngModel)]="editModel.lastName" required maxlength="100">
                  </label>
                  <label>
                    شماره تماس
                    <input name="phoneNumber" [(ngModel)]="editModel.phoneNumber" maxlength="32" dir="ltr">
                  </label>
                  <label>
                    کد ملی
                    <input name="nationalId" [(ngModel)]="editModel.nationalId" maxlength="10" dir="ltr">
                  </label>
                  <label class="full-field">
                    نشانی
                    <input name="address" [(ngModel)]="editModel.address" maxlength="500">
                  </label>
                </div>
                <div class="account-form-actions">
                  <button class="fd-btn fd-btn-primary" type="submit" [disabled]="profileForm.invalid || saving()">
                    {{ saving() ? 'در حال ذخیره…' : 'ذخیره تغییرات' }}
                  </button>
                  <button class="fd-btn fd-btn-secondary" type="button" (click)="cancelEdit()" [disabled]="saving()">انصراف</button>
                </div>
              </form>
            } @else if (profile(); as p) {
              <div class="account-profile">
                <div class="account-avatar">{{ initials() }}</div>
                <div>
                  <strong>{{ name() || 'کاربر' }}</strong>
                  <p class="tabular">{{ p['phoneNumber'] || 'شماره تماس ثبت نشده' }}</p>
                  <small>{{ p['address'] || 'نشانی ثبت نشده' }}</small>
                </div>
              </div>
            } @else {
              <p class="muted">اطلاعات پروفایل هنوز بارگذاری نشده است.</p>
            }
          </section>

          <section class="panel account-panel">
            <div class="panel-heading">
              <div>
                <span class="eyebrow">خریدهای من</span>
                <h2>سفارش‌های فروشگاه</h2>
              </div>
              <a class="quiet-btn" [routerLink]="['/site', slug(), 'orders']">همه سفارش‌ها</a>
            </div>
            @if (orders().length) {
              <div class="account-orders">
                @for (order of orders().slice(0, 5); track order.orderCode) {
                  <a class="account-order" [routerLink]="['/site', slug(), 'orders']" [queryParams]="{ code: order.orderCode }">
                    <span class="order-monogram">س</span>
                    <div>
                      <strong class="tabular" dir="ltr">{{ order.orderCode }}</strong>
                      <small class="tabular">{{ date(order.createdAt) }}</small>
                    </div>
                    <app-status-indicator
                      [label]="statusMeta(order.status).label"
                      [tone]="statusMeta(order.status).tone"/>
                    <b class="tabular">{{ money(order.pricing.total) }} {{ currency(order.pricing.currency) }}</b>
                  </a>
                }
              </div>
            } @else {
              <div class="account-empty">
                <p>هنوز سفارشی ثبت نشده است.</p>
                <a [routerLink]="['/site', slug(), 'shop']">مشاهده و انتخاب از فروشگاه</a>
              </div>
            }
          </section>

          <section class="panel account-panel account-learning">
            <div class="panel-heading">
              <div>
                <span class="eyebrow">مسیر یادگیری</span>
                <h2>دوره‌های من</h2>
              </div>
              <a class="quiet-btn" [routerLink]="['/site', slug(), 'courses']">مشاهده دوره‌ها</a>
            </div>
            @if (enrollments().length) {
              <div class="account-courses">
                @for (item of enrollments(); track item['enrollmentId']) {
                  <a class="account-course" [routerLink]="['/customer-learning', item['classId'], item['enrollmentId']]">
                    <span class="order-monogram"><app-icon name="book"/></span>
                    <div>
                      <strong>{{ item['title'] || 'دوره آموزشی' }}</strong>
                      <small class="tabular">{{ term(item) }}</small>
                    </div>
                    <span class="order-status">{{ courseStatus(item['status']) }}</span>
                    <span class="account-course-link">کلاس و کارنامه</span>
                  </a>
                }
              </div>
            } @else {
              <div class="account-course-note">
                <p>هنوز در دوره‌ای ثبت‌نام نکرده‌اید. برای مشاهده دوره‌های آکادمی وارد صفحه دوره‌ها شوید.</p>
                <a [routerLink]="['/site', slug(), 'courses']">مشاهده دوره‌های آکادمی</a>
              </div>
            }
          </section>
        </div>
      </main>

      <app-portal-footer [slug]="slug()"/>
    </div>
  `
})
export class AccountComponent {
  private readonly api = inject(PlatformApi);
  private readonly orderRepo = inject(ORDER_REPOSITORY);
  private readonly auth = inject(AuthSession);
  private readonly siteConfig = inject(SiteConfigService);

  readonly slug = computed(() => this.siteConfig.brand().slug || 'fandoq');
  readonly profile = signal<Row | null>(null);
  readonly orders = signal<Order[]>([]);
  readonly enrollments = signal<Row[]>([]);
  readonly error = signal('');
  readonly message = signal('');
  readonly editing = signal(false);
  readonly saving = signal(false);
  editModel = { firstName: '', lastName: '', phoneNumber: '', address: '', nationalId: '' };

  constructor() {
    this.api.get<Row>('/users/me').subscribe({
      next: profile => this.profile.set(profile),
      error: error => this.error.set(errorMessage(error))
    });
    this.orderRepo.listOrders().subscribe({
      next: orders => this.orders.set(orders),
      error: error => this.error.set(errorMessage(error))
    });
    this.api.get<Row[]>('/portal/academy/enrollments').subscribe({
      next: rows => this.enrollments.set(Array.isArray(rows) ? rows : []),
      error: () => this.enrollments.set([])
    });
  }

  startEdit(): void {
    const profile = this.profile();
    if (!profile) return;
    this.editModel = {
      firstName: String(profile['firstName'] ?? ''),
      lastName: String(profile['lastName'] ?? ''),
      phoneNumber: String(profile['phoneNumber'] ?? ''),
      address: String(profile['address'] ?? ''),
      nationalId: String(profile['nationalId'] ?? '')
    };
    this.message.set('');
    this.error.set('');
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  saveProfile(): void {
    if (this.saving()) return;
    const firstName = this.editModel.firstName.trim();
    const lastName = this.editModel.lastName.trim();
    const nationalId = this.editModel.nationalId.trim();
    if (!firstName || !lastName) {
      this.error.set('نام و نام خانوادگی الزامی است.');
      return;
    }
    if (nationalId && !/^[0-9]{10}$/.test(nationalId)) {
      this.error.set('کد ملی باید ۱۰ رقم باشد.');
      return;
    }
    const current = this.profile() ?? {};
    const body = {
      firstName,
      lastName,
      phoneNumber: this.editModel.phoneNumber.trim() || null,
      address: this.editModel.address.trim() || null,
      nationalId: nationalId || null,
      birthDate: current['birthDate'] ?? null,
      description: current['description'] ?? null,
      profileImageUrl: current['profileImageUrl'] ?? null
    };
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.api.send<Row>('PUT', '/users/me', body).subscribe({
      next: profile => {
        this.profile.set(profile);
        this.saving.set(false);
        this.editing.set(false);
        this.message.set('اطلاعات پروفایل به‌روزرسانی شد.');
      },
      error: error => {
        this.saving.set(false);
        this.error.set(errorMessage(error));
      }
    });
  }

  logout(): void {
    this.auth.logout();
  }

  name(): string {
    const profile = this.profile();
    return [profile?.['firstName'], profile?.['lastName']].filter(Boolean).join(' ');
  }

  initials(): string {
    return this.name().split(/\s+/).filter(Boolean).map(part => part[0]).slice(0, 2).join('') || 'ک';
  }

  date(value: unknown): string {
    return value ? formatJalaliValue(value, 'date') : 'تاریخ نامشخص';
  }

  term(item: Row): string {
    const start = item['startsOn'] ? formatJalaliValue(item['startsOn'], 'date') : '';
    const end = item['endsOn'] ? formatJalaliValue(item['endsOn'], 'date') : '';
    if (start && end) return `${start} تا ${end}`;
    if (start) return `شروع از ${start}`;
    return 'زمان‌بندی به‌زودی اعلام می‌شود';
  }

  money(value: unknown): string {
    return Number(value ?? 0).toLocaleString('fa-IR');
  }

  currency(code: unknown): string {
    if (code === 'IRR') return 'ریال';
    if (code === 'IRT') return 'تومان';
    return String(code ?? '');
  }

  statusMeta(status: OrderStatus): { label: string; tone: StatusTone } {
    const meta = ORDER_STATUS_META[status];
    if (!meta) return { label: String(status ?? ''), tone: 'neutral' };
    const tone: StatusTone =
      meta.tone === 'success' || meta.tone === 'info' || meta.tone === 'warning' || meta.tone === 'danger'
        ? meta.tone
        : 'neutral';
    return { label: meta.label, tone };
  }

  courseStatus(value: unknown): string {
    return (
      ({
        ENROLLED: 'ثبت‌نام‌شده',
        COMPLETED: 'تکمیل‌شده',
        CANCELLED: 'لغوشده',
        TRANSFERRED: 'منتقل‌شده'
      } as Record<string, string>)[String(value)] ?? String(value ?? '')
    );
  }
}
