import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IconComponent } from './icon.component';
import { CartService } from '../../core/cart.service';
import { AuthSession } from '../../core/auth';

@Component({
  selector: 'app-portal-header',
  imports: [RouterLink, FormsModule, IconComponent],
  template: `
    <header class="fd-header">
      <div class="fd-header-inner">
        <a class="fd-wordmark" [routerLink]="['/site', slug()]" aria-label="صفحه اصلی فندق">
          <span class="fd-wordmark-dot" aria-hidden="true">ف</span>
          <span>{{ brandName() || 'فندق' }}</span>
        </a>

        <nav class="fd-nav" aria-label="ناوبری اصلی">
          <a [routerLink]="['/site', slug()]" [class.is-active]="active() === 'home'">خانه</a>
          <a [routerLink]="['/site', slug(), 'courses']" [class.is-active]="active() === 'courses'">آکادمی</a>
          <a [routerLink]="['/site', slug(), 'shop']" [class.is-active]="active() === 'shop'">فروشگاه</a>
          <a [routerLink]="['/site', slug()]" fragment="story">داستان ما</a>
          <a [routerLink]="['/site', slug()]" fragment="contact">تماس</a>
        </nav>

        <div class="fd-header-actions">
          <button
            type="button"
            class="fd-icon-action"
            aria-label="جست‌وجو در فروشگاه و آکادمی"
            (click)="searchOpen.set(true)">
            <app-icon name="search"/>
          </button>

          <button
            type="button"
            class="fd-cart-trigger"
            [attr.aria-label]="'سبد خرید با ' + cart.itemCount() + ' کالا'"
            (click)="cart.openDrawer()">
            <app-icon name="bag"/>
            <span class="fd-cart-label">سبد</span>
            @if (cart.itemCount() > 0) {
              <span class="fd-cart-count tabular">{{ cart.itemCount().toLocaleString('fa-IR') }}</span>
            }
          </button>

          <a class="fd-account-link" routerLink="/account">
            <app-icon name="user"/>
            <span>{{ auth.authenticated() ? 'حساب کاربری' : 'ورود به حساب' }}</span>
          </a>

          <button
            type="button"
            class="fd-mobile-toggle"
            aria-label="باز کردن منوی موبایل"
            [attr.aria-expanded]="mobileOpen()"
            (click)="mobileOpen.set(true)">
            <app-icon name="menu"/>
          </button>
        </div>
      </div>
    </header>

    @if (mobileOpen()) {
      <div class="fd-drawer-scrim" (click)="mobileOpen.set(false)">
        <aside class="fd-mobile-menu" role="dialog" aria-modal="true" aria-label="منوی سایت" (click)="$event.stopPropagation()">
          <div class="fd-mobile-menu-head">
            <span class="fd-wordmark">
              <span class="fd-wordmark-dot" aria-hidden="true">ف</span>
              <span>{{ brandName() || 'فندق' }}</span>
            </span>
            <button type="button" class="fd-icon-action" aria-label="بستن منو" (click)="mobileOpen.set(false)">
              <app-icon name="close"/>
            </button>
          </div>
          <nav class="fd-mobile-links" aria-label="منوی موبایل">
            <a [routerLink]="['/site', slug()]" (click)="mobileOpen.set(false)">خانه</a>
            <a [routerLink]="['/site', slug(), 'courses']" (click)="mobileOpen.set(false)">آکادمی و دوره‌ها</a>
            <a [routerLink]="['/site', slug(), 'shop']" (click)="mobileOpen.set(false)">فروشگاه مواد و ابزار</a>
            <a [routerLink]="['/site', slug()]" fragment="story" (click)="mobileOpen.set(false)">داستان فندق</a>
            <a [routerLink]="['/site', slug()]" fragment="contact" (click)="mobileOpen.set(false)">تماس و ارتباط</a>
          </nav>
          <div class="fd-mobile-menu-foot">
            <a class="fd-btn fd-btn-primary fd-btn-block" routerLink="/account" (click)="mobileOpen.set(false)">
              {{ auth.authenticated() ? 'حساب کاربری' : 'ورود به حساب کاربری' }}
            </a>
            <button type="button" class="fd-btn fd-btn-secondary fd-btn-block" (click)="mobileOpen.set(false); cart.openDrawer()">
              سبد خرید ({{ cart.itemCount().toLocaleString('fa-IR') }})
            </button>
          </div>
        </aside>
      </div>
    }

    @if (searchOpen()) {
      <div class="fd-modal-scrim" (click)="searchOpen.set(false)">
        <div class="fd-search-modal" role="dialog" aria-modal="true" aria-label="جست‌وجو در پلتفرم فندق" (click)="$event.stopPropagation()">
          <div class="fd-search-head">
            <app-icon name="search"/>
            <input
              type="search"
              placeholder="نام دوره، شکلات، آرد، ابزار یا دستور…"
              [(ngModel)]="searchText"
              (keydown.enter)="runSearch('shop')"
              autofocus>
            <button type="button" class="fd-icon-action" aria-label="بستن جست‌وجو" (click)="searchOpen.set(false)">
              <app-icon name="close"/>
            </button>
          </div>
          <div class="fd-search-suggestions">
            <p class="fd-search-caption">جست‌وجوی مستقیم در</p>
            <div class="fd-search-actions">
              <button type="button" class="fd-btn fd-btn-primary" (click)="runSearch('shop')">
                جست‌وجو در فروشگاه
              </button>
              <button type="button" class="fd-btn fd-btn-secondary" (click)="runSearch('courses')">
                جست‌وجو در آکادمی
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class PortalHeaderComponent {
  readonly slug = input.required<string>();
  readonly brandName = input<string>('');
  readonly active = input<'home' | 'courses' | 'shop' | 'page'>('home');
  readonly cart = inject(CartService);
  readonly auth = inject(AuthSession);
  private readonly router = inject(Router);

  readonly mobileOpen = signal(false);
  readonly searchOpen = signal(false);
  searchText = '';

  runSearch(target: 'shop' | 'courses'): void {
    const q = this.searchText.trim();
    this.searchOpen.set(false);
    void this.router.navigate(['/site', this.slug(), target], q ? { queryParams: { q } } : {});
  }
}
