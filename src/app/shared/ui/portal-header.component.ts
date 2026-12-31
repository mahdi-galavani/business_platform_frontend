import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { PlatformApi } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { CartService } from '../../core/cart.service';
import { SiteConfigService, SiteNavLink } from '../../domain/site.config';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-portal-header',
  imports: [RouterLink, FormsModule, IconComponent],
  templateUrl: './portal-header.component.html'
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

  private readonly navEvent = toSignal(
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)),
    { initialValue: null }
  );
  readonly currentPath = computed(() => {
    const raw = this.navEvent()?.urlAfterRedirects ?? this.router.url ?? '/';
    return raw.split('?')[0].split('#')[0];
  });
  readonly isAccountTab = computed(() => {
    const p = this.currentPath();
    return p.startsWith('/account') || p.includes('/orders');
  });
  readonly isShopTab = computed(() => {
    const p = this.currentPath();
    return this.active() === 'shop' || p.includes('/shop') || p.includes('/checkout') || p.includes('/cart');
  });
  readonly isCoursesTab = computed(() => {
    const p = this.currentPath();
    return this.active() === 'courses' || p.includes('/courses');
  });
  readonly isHomeTab = computed(() =>
    !this.isAccountTab() && !this.isShopTab() && !this.isCoursesTab() && this.active() === 'home'
  );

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
