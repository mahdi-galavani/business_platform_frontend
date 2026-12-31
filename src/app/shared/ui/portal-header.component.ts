import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PlatformApi } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { CartService } from '../../core/cart.service';
import { SiteConfigService, SiteNavLink } from '../../domain/site.config';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-portal-header',
  imports: [RouterLink, FormsModule, IconComponent],
  template: `
    <header class="fd-header">
      <div class="fd-header-inner">
        <a
          class="fd-wordmark"
          [routerLink]="['/site', activeSlug()]"
          [attr.aria-label]="'صفحه اصلی ' + displayBrand()">
          @if (siteConfig.brand().logoUrl; as logo) {
            <img class="fd-logo-img" [src]="logo" [alt]="displayBrand()">
          } @else {
            <span class="fd-wordmark-dot" aria-hidden="true">{{ siteConfig.brand().shortMark }}</span>
          }
          <span>{{ displayBrand() }}</span>
        </a>

        <nav class="fd-nav" aria-label="ناوبری اصلی">
          @for (item of navItems(); track item.id) {
            @if (item.externalUrl) {
              <a [href]="item.externalUrl" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
            } @else {
              <a
                [routerLink]="linkFor(item)"
                [fragment]="item.fragment"
                [class.is-active]="item.matchActive && active() === item.matchActive">
                {{ item.label }}
              </a>
            }
          }
        </nav>

        <div class="fd-header-actions">
          <button
            type="button"
            class="fd-icon-action"
            [attr.aria-label]="'جست‌وجو در ' + displayBrand()"
            (click)="searchOpen.set(true)">
            <app-icon name="search"/>
          </button>

          <button
            type="button"
            class="fd-cart-trigger"
            [attr.aria-label]="'سبد خرید با ' + cart.itemCount() + ' کالا'"
            (click)="cart.openDrawer()">
            <app-icon name="bag"/>
            <span class="fd-cart-label">{{ siteConfig.header().cartLabel }}</span>
            @if (cart.itemCount() > 0) {
              <span class="fd-cart-count tabular">{{ cart.itemCount().toLocaleString('fa-IR') }}</span>
            }
          </button>

          <a
            class="fd-account-link"
            [routerLink]="auth.authenticated() ? '/account' : '/login'"
            [queryParams]="auth.authenticated() ? {} : { site: activeSlug() }"
            [attr.title]="accountTitle()">
            <app-icon name="user"/>
            @if (auth.authenticated()) {
              @if (username()) {
                <span class="fd-account-user" dir="ltr">{{ username() }}</span>
              } @else {
                <span>{{ siteConfig.header().accountLabelAuth }}</span>
              }
            } @else {
              <span>{{ siteConfig.header().accountLabelGuest }}</span>
            }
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
        <aside
          class="fd-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="منوی سایت"
          (click)="$event.stopPropagation()">
          <div class="fd-mobile-menu-head">
            <span class="fd-wordmark">
              @if (siteConfig.brand().logoUrl; as logo) {
                <img class="fd-logo-img" [src]="logo" [alt]="displayBrand()">
              } @else {
                <span class="fd-wordmark-dot" aria-hidden="true">{{ siteConfig.brand().shortMark }}</span>
              }
              <span>{{ displayBrand() }}</span>
            </span>
            <button type="button" class="fd-icon-action" aria-label="بستن منو" (click)="mobileOpen.set(false)">
              <app-icon name="close"/>
            </button>
          </div>
          <nav class="fd-mobile-links" aria-label="منوی موبایل">
            @for (item of navItems(); track item.id) {
              @if (item.externalUrl) {
                <a [href]="item.externalUrl" target="_blank" rel="noopener noreferrer" (click)="mobileOpen.set(false)">
                  {{ item.mobileLabel || item.label }}
                </a>
              } @else {
                <a [routerLink]="linkFor(item)" [fragment]="item.fragment" (click)="mobileOpen.set(false)">
                  {{ item.mobileLabel || item.label }}
                </a>
              }
            }
          </nav>
          <div class="fd-mobile-menu-foot">
            <a
              class="fd-btn fd-btn-primary fd-btn-block"
              [routerLink]="auth.authenticated() ? '/account' : '/login'"
              [queryParams]="auth.authenticated() ? {} : { site: activeSlug() }"
              (click)="mobileOpen.set(false)">
              @if (auth.authenticated() && username()) {
                {{ siteConfig.header().accountLabelAuth }} · <span dir="ltr">{{ username() }}</span>
              } @else {
                {{ auth.authenticated() ? siteConfig.header().accountLabelAuth : siteConfig.header().mobileAccountLabelGuest }}
              }
            </a>
            @if (!auth.authenticated()) {
              <a
                class="fd-btn fd-btn-secondary fd-btn-block"
                routerLink="/register"
                [queryParams]="{ site: activeSlug() }"
                (click)="mobileOpen.set(false)">
                ثبت‌نام مشتری
              </a>
            }
            <button type="button" class="fd-btn fd-btn-secondary fd-btn-block" (click)="mobileOpen.set(false); cart.openDrawer()">
              سبد خرید ({{ cart.itemCount().toLocaleString('fa-IR') }})
            </button>
          </div>
        </aside>
      </div>
    }

    @if (searchOpen()) {
      <div class="fd-modal-scrim" (click)="searchOpen.set(false)">
        <div
          class="fd-search-modal"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="'جست‌وجو در ' + displayBrand()"
          (click)="$event.stopPropagation()">
          <div class="fd-search-head">
            <app-icon name="search"/>
            <input
              type="search"
              [placeholder]="siteConfig.header().searchPlaceholder"
              [(ngModel)]="searchText"
              (keydown.enter)="runSearch('shop')"
              autofocus>
            <button type="button" class="fd-icon-action" aria-label="بستن جست‌وجو" (click)="searchOpen.set(false)">
              <app-icon name="close"/>
            </button>
          </div>
          <div class="fd-search-suggestions">
            <p class="fd-search-caption">{{ siteConfig.header().searchCaption }}</p>
            <div class="fd-search-actions">
              @if (siteConfig.isModuleEnabled('commerce')) {
                <button type="button" class="fd-btn fd-btn-primary" (click)="runSearch('shop')">
                  {{ siteConfig.header().shopSearchLabel }}
                </button>
              }
              @if (siteConfig.isModuleEnabled('academy')) {
                <button type="button" class="fd-btn fd-btn-secondary" (click)="runSearch('courses')">
                  {{ siteConfig.header().coursesSearchLabel }}
                </button>
              }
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

  readonly siteConfig = inject(SiteConfigService);
  readonly cart = inject(CartService);
  readonly auth = inject(AuthSession);
  private readonly api = inject(PlatformApi);
  private readonly router = inject(Router);

  readonly mobileOpen = signal(false);
  readonly searchOpen = signal(false);
  searchText = '';

  readonly activeSlug = computed(() => this.slug() || this.siteConfig.brand().slug);
  readonly displayBrand = computed(() => this.brandName().trim() || this.siteConfig.brand().name);
  readonly username = computed(() => this.auth.currentUser()?.username ?? '');
  readonly accountTitle = computed(() => {
    if (!this.auth.authenticated()) return this.siteConfig.header().accountLabelGuest;
    const name = this.username();
    return name ? `${this.siteConfig.header().accountLabelAuth} (${name})` : this.siteConfig.header().accountLabelAuth;
  });

  /** Navigation entries filtered by the tenant's enabled modules (commerce / academy). */
  readonly navItems = computed(() =>
    this.siteConfig.header().navItems.filter(item => {
      if (item.sitePath === 'courses') return this.siteConfig.isModuleEnabled('academy');
      if (item.sitePath === 'shop' || item.sitePath === 'orders') {
        return this.siteConfig.isModuleEnabled('commerce');
      }
      return true;
    })
  );

  constructor() {
    effect(() => {
      const slug = this.activeSlug();
      untracked(() => {
        this.api.publicSite(slug).subscribe({
          next: site => this.siteConfig.applyPublicSite(site),
          error: () => {}
        });
      });
    });
  }

  linkFor(item: SiteNavLink): string[] | null {
    return this.siteConfig.routerLinkFor(this.activeSlug(), item);
  }

  runSearch(target: 'shop' | 'courses'): void {
    const q = this.searchText.trim();
    this.searchOpen.set(false);
    void this.router.navigate(['/site', this.activeSlug(), target], q ? { queryParams: { q } } : {});
  }
}
