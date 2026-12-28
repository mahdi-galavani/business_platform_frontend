import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-portal-footer',
  imports: [RouterLink, FormsModule, IconComponent],
  template: `
    <footer class="fd-footer">
      <div class="fd-container">
        <div class="fd-footer-grid">
          <div class="fd-footer-brand">
            <a class="fd-wordmark" [routerLink]="['/site', slug()]">
              <span class="fd-wordmark-dot" aria-hidden="true">ف</span>
              <span>{{ brandName() || 'فندق' }}</span>
            </a>
            <p class="fd-footer-desc">
              آکادمی تخصصی آموزش شیرینی‌پزی، نان‌های تخمیری و فروشگاه منتخب مواد اولیه و ابزارهای کارگاهی.
            </p>
          </div>

          <div>
            <h3 class="fd-footer-heading">آکادمی و فروشگاه</h3>
            <ul class="fd-footer-links">
              <li><a [routerLink]="['/site', slug(), 'courses']">دوره‌های آموزشی</a></li>
              <li><a [routerLink]="['/site', slug(), 'shop']">مواد اولیه و ابزار</a></li>
              <li><a [routerLink]="['/site', slug()]" fragment="story">داستان و فلسفه فندق</a></li>
              <li><a [routerLink]="['/site', slug()]" fragment="journal">یادداشت‌های آموزشی</a></li>
            </ul>
          </div>

          <div>
            <h3 class="fd-footer-heading">حساب و مدیریت</h3>
            <ul class="fd-footer-links">
              <li><a routerLink="/login" [queryParams]="{ returnUrl: '/account' }">حساب کاربری هنرجو</a></li>
              <li><a routerLink="/login" [queryParams]="{ returnUrl: '/admin' }">ورود به داشبورد مدیریت</a></li>
              <li><a routerLink="/login" [queryParams]="{ returnUrl: '/settings' }">تنظیمات ظاهر و تم‌ها</a></li>
              <li><a [routerLink]="['/site', slug()]" fragment="contact">پشتیبانی و ارتباط</a></li>
            </ul>
          </div>

          <div>
            <h3 class="fd-footer-heading">خبرنامه فصل</h3>
            <p class="fd-footer-note">رسپی‌های فصلی، معرفی مواد اولیه تازه و زمان ثبت‌نام کارگاه‌ها.</p>
            @if (subscribed()) {
              <p class="fd-footer-success" role="status">
                <app-icon name="check"/>
                نشانی ایمیل شما ثبت شد.
              </p>
            } @else {
              <form class="fd-newsletter-form" (ngSubmit)="subscribe()">
                <label class="sr-only" for="fd-newsletter-email">نشانی ایمیل</label>
                <input
                  id="fd-newsletter-email"
                  name="email"
                  type="email"
                  dir="ltr"
                  placeholder="name@example.com"
                  [(ngModel)]="email"
                  required>
                <button type="submit" class="fd-btn fd-btn-primary">عضویت</button>
              </form>
            }
          </div>
        </div>

        <div class="fd-footer-bottom">
          <span>© ۱۴۰۵ {{ brandName() || 'فندق' }} · تمامی حقوق محفوظ است.</span>
          <span class="fd-footer-meta">تهران · ارسال سراسری · پشتیبانی کارگاهی</span>
        </div>
      </div>
    </footer>
  `
})
export class PortalFooterComponent {
  readonly slug = input.required<string>();
  readonly brandName = input<string>('');
  private readonly toast = inject(ToastService);

  email = '';
  readonly subscribed = signal(false);

  subscribe(): void {
    if (!this.email.trim() || !this.email.includes('@')) return;
    this.subscribed.set(true);
    this.email = '';
    this.toast.show('عضویت شما در خبرنامه فصلی فندق ثبت شد.');
  }
}
