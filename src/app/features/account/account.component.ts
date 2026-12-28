import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';

@Component({
  imports: [RouterLink],
  template: `
    <section class="account-welcome"><div><span class="eyebrow">حساب مشتری</span><h1>خوش برگشتی<span>،</span> {{ name() }}</h1><p>سفارش‌ها و اطلاعات حسابت را از اینجا دنبال کن.</p></div><a class="account-shop-link" routerLink="/workspace/commerce">رفتن به فروشگاه <span>↗</span></a></section>
    @if (error()) { <div class="notice">{{ error() }}</div> }
    <div class="account-grid"><section class="panel account-panel"><div class="panel-heading"><div><span class="eyebrow">حساب من</span><h2>اطلاعات پروفایل</h2></div><a class="quiet-btn" routerLink="/settings">ویرایش اطلاعات</a></div>@if (profile(); as p) { <div class="account-profile"><div class="account-avatar">{{ initials() }}</div><div><strong>{{ name() || 'مشتری عزیز' }}</strong><p>{{ p['phoneNumber'] || 'شماره تماس ثبت نشده' }}</p><small>{{ p['address'] || 'نشانی ثبت نشده' }}</small></div></div> } @else { <p class="muted">اطلاعات پروفایل در دسترس نیست یا برای این حساب مجوز آن فعال نشده.</p> }</section>
      <section class="panel account-panel"><div class="panel-heading"><div><span class="eyebrow">خریدهای من</span><h2>سفارش‌های اخیر</h2></div><a class="quiet-btn" routerLink="/workspace/commerce">همه سفارش‌ها</a></div>@if (orders().length) { <div class="account-orders">@for (order of orders().slice(0,5); track order['id']) { <div class="account-order"><span class="order-monogram">W</span><div><strong>سفارش {{ shortId(order['id']) }}</strong><small>{{ date(order['createdAt']) }}</small></div><span class="order-status">{{ status(order['status']) }}</span><b>{{ money(order['total'], order['currency']) }}</b></div> }</div> } @else { <div class="account-empty"><span>◇</span><p>هنوز سفارشی ثبت نکرده‌ای.</p><a routerLink="/workspace/commerce">مشاهدهٔ فروشگاه ←</a></div> }</section>
      <section class="panel account-panel account-learning"><div class="panel-heading"><div><span class="eyebrow">مسیر رشد</span><h2>دوره‌های من</h2></div><a class="quiet-btn" routerLink="/workspace/academy">ورود به آکادمی</a></div><div class="account-course-note"><span>✳</span><p>برای مشاهدهٔ دوره‌ها و کلاس‌های ثبت‌نام‌شده، وارد بخش آکادمی شو.</p><a routerLink="/workspace/academy">رفتن به آکادمی ↗</a></div></section>
    </div>
  `
})
export class AccountComponent {
  private api = inject(PlatformApi);
  profile = signal<Row | null>(null);
  orders = signal<Row[]>([]);
  error = signal('');
  constructor() {
    this.api.get<Row>('/users/me').subscribe({ next: p => this.profile.set(p), error: e => this.error.set(errorMessage(e)) });
    this.api.get<Row[]>('/shop/orders').subscribe({ next: rows => this.orders.set(rows), error: e => this.error.set(errorMessage(e)) });
  }
  name() { const p = this.profile(); return [p?.['firstName'], p?.['lastName']].filter(Boolean).join(' '); }
  initials() { return this.name().split(/\s+/).filter(Boolean).map(s => s[0]).slice(0, 2).join('') || 'W'; }
  shortId(value: unknown) { return String(value ?? '—').slice(0, 8).toUpperCase(); }
  date(value: unknown) { return value ? new Date(String(value)).toLocaleDateString('fa-IR') : 'تاریخ نامشخص'; }
  money(value: unknown, currency: unknown) { return `${Number(value ?? 0).toLocaleString('fa-IR')} ${currency || 'تومان'}`; }
  status(value: unknown) { return ({PENDING:'در انتظار', PAID:'پرداخت شده', FULFILLED:'تکمیل شده', CANCELLED:'لغو شده', RETURNED:'مرجوع شده'} as Record<string,string>)[String(value)] ?? String(value ?? ''); }
}
