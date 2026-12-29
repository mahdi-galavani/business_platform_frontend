import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { formatJalaliValue } from '../../shared/date/jalali';

@Component({
  imports: [RouterLink],
  template: `
    <section class="account-welcome">
      <div>
        <span class="eyebrow light">حساب کاربری</span>
        <h1>خوش برگشتی{{ name() ? '، ' + name() : '' }}</h1>
        <p>سفارش‌های فروشگاه، اطلاعات پروفایل و مسیر آموزشی خود را از این بخش دنبال کنید.</p>
      </div>
      <a class="account-shop-link" routerLink="/site/fandoq/shop">بازدید از فروشگاه</a>
    </section>

    @if (error()) {
      <div class="notice">{{ error() }}</div>
    }

    <div class="account-grid">
      <section class="panel account-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">حساب من</span>
            <h2>اطلاعات پروفایل</h2>
          </div>
          <a class="quiet-btn" routerLink="/settings">تنظیمات</a>
        </div>
        @if (profile(); as p) {
          <div class="account-profile">
            <div class="account-avatar">{{ initials() }}</div>
            <div>
              <strong>{{ name() || 'مشتری عزیز' }}</strong>
              <p class="tabular">{{ p['phoneNumber'] || 'شماره تماس ثبت نشده' }}</p>
              <small>{{ p['address'] || 'نشانی ثبت نشده' }}</small>
            </div>
          </div>
        } @else {
          <p class="muted">اطلاعات پروفایل در دسترس نیست یا مجوز آن برای این حساب فعال نشده.</p>
        }
      </section>

      <section class="panel account-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">خریدهای من</span>
            <h2>سفارش‌های اخیر</h2>
          </div>
          <a class="quiet-btn" routerLink="/site/fandoq/orders">پیگیری سفارش‌ها</a>
        </div>
        @if (orders().length) {
          <div class="account-orders">
            @for (order of orders().slice(0, 5); track order['id']) {
              <div class="account-order">
                <span class="order-monogram">ف</span>
                <div>
                  <strong class="tabular">سفارش {{ shortId(order['id']) }}</strong>
                  <small class="tabular">{{ date(order['createdAt']) }}</small>
                </div>
                <span class="order-status">{{ status(order['status']) }}</span>
                <b class="tabular">{{ money(order['total'], order['currency']) }}</b>
              </div>
            }
          </div>
        } @else {
          <div class="account-empty">
            <p>هنوز سفارشی در حساب سرور ثبت نشده است.</p>
            <a routerLink="/site/fandoq/orders">مشاهده و پیگیری سفارش‌های فروشگاه ←</a>
          </div>
        }
      </section>

      <section class="panel account-panel account-learning">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">مسیر یادگیری</span>
            <h2>دوره‌های آکادمی من</h2>
          </div>
          <a class="quiet-btn" routerLink="/workspace/academy">ورود به آکادمی</a>
        </div>
        <div class="account-course-note">
          <p>برای مشاهده کلاس‌های ثبت‌نام‌شده، ویدئوها و تکلیف‌ها وارد بخش آکادمی شوید.</p>
          <a routerLink="/site/fandoq/courses">مرور همه دوره‌ها ←</a>
        </div>
      </section>
    </div>
  `
})
export class AccountComponent {
  private readonly api = inject(PlatformApi);
  readonly profile = signal<Row | null>(null);
  readonly orders = signal<Row[]>([]);
  readonly error = signal('');

  constructor() {
    this.api.get<Row>('/users/me').subscribe({
      next: p => this.profile.set(p),
      error: e => this.error.set(errorMessage(e))
    });
    this.api.get<Row[]>('/shop/orders').subscribe({
      next: rows => this.orders.set(rows),
      error: e => this.error.set(errorMessage(e))
    });
  }

  name(): string {
    const p = this.profile();
    return [p?.['firstName'], p?.['lastName']].filter(Boolean).join(' ');
  }

  initials(): string {
    return this.name().split(/\s+/).filter(Boolean).map(s => s[0]).slice(0, 2).join('') || 'ف';
  }

  shortId(value: unknown): string {
    return String(value ?? '—').slice(0, 8).toUpperCase();
  }

  date(value: unknown): string {
    return value ? formatJalaliValue(value, 'date') : 'تاریخ نامشخص';
  }

  money(value: unknown, currency: unknown): string {
    return `${Number(value ?? 0).toLocaleString('fa-IR')} ${currency || 'تومان'}`;
  }

  status(value: unknown): string {
    return (
      ({
        PENDING: 'در انتظار',
        PAID: 'پرداخت شده',
        FULFILLED: 'تکمیل شده',
        CANCELLED: 'لغو شده',
        RETURNED: 'مرجوع شده'
      } as Record<string, string>)[String(value)] ?? String(value ?? '')
    );
  }
}
