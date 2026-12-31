import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { IconComponent } from '../shared/ui/icon.component';
import { CartDrawerComponent } from '../shared/ui/cart-drawer.component';
import { ToastHostComponent } from '../shared/ui/toast-host.component';
import { canSeeItem, groups, linkFor } from './navigation';
import { AuthSession } from '../core/auth';
import { ThemeService } from '../core/theme.service';
import { SiteConfigService } from '../domain/site.config';
import { formatJalaliLong, todayJalali } from '../shared/date/jalali';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, IconComponent, CartDrawerComponent, ToastHostComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly router = inject(Router);
  readonly auth = inject(AuthSession);
  readonly theme = inject(ThemeService);
  readonly siteConfig = inject(SiteConfigService);

  private readonly events = toSignal(
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)),
    { initialValue: null }
  );

  readonly url = computed(() => this.events()?.urlAfterRedirects ?? this.router.url ?? '/');
  readonly cleanPath = computed(() => this.url().split('?')[0].split('#')[0]);
  readonly isPublicRoute = computed(() => {
    const p = this.cleanPath();
    return p === '/'
      || p.startsWith('/site/')
      || p.startsWith('/account')
      || p.startsWith('/register')
      || p.startsWith('/customer-learning/');
  });
  readonly isLoginRoute = computed(() => this.cleanPath().startsWith('/login'));

  readonly visibleGroups = computed(() => {
    const permissions = this.auth.permissions();
    const modules = this.auth.modules();
    return groups
      .map(group => ({
        label: group.label,
        items: group.items.filter(item => canSeeItem(item, permissions, modules))
      }))
      .filter(group => group.items.length > 0);
  });
  readonly canViewBranding = computed(() => this.auth.hasAnyPermission(['tenant.profile.read', 'tenant.profile.update']));
  readonly canManageModules = computed(() => this.auth.hasAnyPermission(['tenant.module.read', 'tenant.module.manage']));
  readonly linkFor = linkFor;
  readonly drawer = signal(false);
  readonly sidebarCollapsed = signal(this.readSidebarCollapsed());
  readonly searchOpen = signal(false);
  readonly query = signal('');
  readonly all = groups.flatMap(g => g.items);

  readonly isDarkDashboard = computed(() => {
    const mode = this.theme.userPrefs().mode;
    return mode === 'dark' || (mode === 'inherit' && this.theme.activeConfig().mode === 'dark');
  });

  readonly matches = computed(() =>
    this.visibleGroups().flatMap(g => g.items).filter(x => x.label.includes(this.query().trim()))
  );

  readonly title = computed(() => {
    const p = this.cleanPath();
    if (p.startsWith('/learning-room/')) return 'اتاق یادگیری';
    if (p === '/access') return 'نقش‌ها و دسترسی‌ها';
    if (p === '/settings/themes') return 'ظاهر و تم‌ها';
    if (p === '/account') return 'حساب کاربری';
    return this.all.find(x => linkFor(x.key) === p)?.label ?? 'میزکار مدیریت';
  });

  readonly dashboardClass = computed(() => {
    const prefs = this.theme.userPrefs();
    return {
      'is-compact': prefs.compactDensity,
      'dash-dark': prefs.mode === 'dark',
      'dash-light': prefs.mode === 'light'
    };
  });

  active(key: string): boolean {
    const p = this.cleanPath();
    return p === linkFor(key);
  }

  navigate(key: string): void {
    this.drawer.set(false);
    this.searchOpen.set(false);
    this.query.set('');
    void this.router.navigateByUrl(linkFor(key));
  }

  toggleSidebarCollapse(): void {
    const next = !this.sidebarCollapsed();
    this.sidebarCollapsed.set(next);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('fandogh.sidebar.collapsed', next ? '1' : '0');
      }
    } catch {
      // ignore storage errors
    }
  }

  toggleDashboardMode(): void {
    const next = this.isDarkDashboard() ? 'light' : 'dark';
    this.theme.updateUserPrefs({ mode: next });
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      if (this.isPublicRoute() || this.isLoginRoute()) return;
      event.preventDefault();
      this.searchOpen.set(!this.searchOpen());
    } else if (event.key === 'Escape' && this.searchOpen()) {
      this.searchOpen.set(false);
    }
  }

  private readSidebarCollapsed(): boolean {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem('fandogh.sidebar.collapsed') === '1';
    } catch {
      return false;
    }
  }

  readonly date = formatJalaliLong(todayJalali(), true);
}
