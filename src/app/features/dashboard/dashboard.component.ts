import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformApi, Report, Row, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { IconComponent } from '../../shared/ui/icon.component';
import { StatCardComponent, StatTone } from '../../shared/ui/stat-card/stat-card.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { SiteConfigService } from '../../domain/site.config';
import { canSeeItem, linkFor } from '../../layout/navigation';
import type { NavItem } from '../../layout/navigation';

const CARD_ITEMS: Record<string, NavItem> = {
  commerce: { key: 'commerce', label: 'فروش و انبار', icon: 'box', modules: ['commerce', 'inventory'], permissions: ['commerce.read', 'commerce.manage', 'inventory.read', 'inventory.manage'] },
  academy: { key: 'academy', label: 'آکادمی', icon: 'book', modules: ['academy'], permissions: ['academy.read', 'academy.manage'] },
  crm: { key: 'crm', label: 'ارتباط با مشتری', icon: 'users', modules: ['crm'], permissions: ['crm.read', 'crm.manage'] },
  finance: { key: 'finance', label: 'امور مالی', icon: 'wallet', modules: ['finance'], permissions: ['finance.read', 'finance.manage'] },
  users: { key: 'users', label: 'مدیریت کاربران', icon: 'shield', permission: 'tenant.access.manage' },
  access: { key: 'access', label: 'نقش‌ها و دسترسی‌ها', icon: 'lock', permission: 'tenant.access.manage' }
};

@Component({
  imports: [RouterLink, IconComponent, StatCardComponent, SkeletonComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  private api = inject(PlatformApi);
  readonly auth = inject(AuthSession);
  readonly siteConfig = inject(SiteConfigService);
  report = signal<Report | null>(null);
  loading = signal(false);
  error = signal('');
  linkFor = linkFor;
  private readonly allCards = [
    { ...CARD_ITEMS['commerce'], desc: 'کالا، موجودی و سفارش‌ها' },
    { ...CARD_ITEMS['academy'], desc: 'دوره‌ها و ثبت‌نام‌ها' },
    { ...CARD_ITEMS['crm'], desc: 'پرونده‌ها و پیگیری‌ها' },
    { ...CARD_ITEMS['finance'], desc: 'تعهدات و دریافت و پرداخت' },
    { ...CARD_ITEMS['users'], desc: 'کاربران، نقش‌ها و دسترسی‌ها' },
    { ...CARD_ITEMS['access'], desc: 'مشاهده و تخصیص نقش‌ها و مجوزها' }
  ];
  private readonly allMetrics = [
    { key: 'sales', label: 'سفارش‌های فروش', icon: 'cart', tone: 'mint', modules: ['commerce'], permissions: ['commerce.read', 'commerce.manage'] },
    { key: 'purchases', label: 'سفارش‌های خرید', icon: 'briefcase', tone: 'sand', modules: ['purchasing'], permissions: ['purchasing.read', 'purchasing.manage'] },
    { key: 'enrollments', label: 'ثبت‌نام‌های آموزشی', icon: 'book', tone: 'blue', modules: ['academy'], permissions: ['academy.read', 'academy.manage'] },
    { key: 'profiles', label: 'پرونده‌های مشتری', icon: 'users', tone: 'rose', modules: ['crm'], permissions: ['crm.read', 'crm.manage'] }
  ];
  readonly canSeeReport = computed(() => this.auth.hasPermission('reporting.read') && this.auth.hasModule('reporting'));
  cards = computed(() => {
    const permissions = this.auth.permissions();
    const modules = this.auth.modules();
    return this.allCards.filter(card => canSeeItem(card, permissions, modules));
  });
  metrics = computed(() => {
    const r = this.report();
    const permissions = this.auth.permissions();
    const modules = this.auth.modules();
    return this.allMetrics
      .filter(metric => canSeeItem(metric, permissions, modules))
      .map(metric => ({
        label: metric.label,
        icon: metric.icon,
        tone: (metric.tone === 'mint' ? 'success' : metric.tone === 'sand' ? 'accent' : metric.tone === 'rose' ? 'warning' : 'default') as StatTone,
        value: this.sum(this.rowsFor(metric.key, r))
      }));
  });
  constructor() {
    this.auth.loadCurrentUser().subscribe({
      next: () => { if (this.canSeeReport()) this.load(); },
      error: () => { /* gated dashboard simply omits report metrics */ }
    });
  }
  private rowsFor(key: string, report: Report | null): Row[] | undefined {
    switch (key) {
      case 'sales': return report?.sales;
      case 'purchases': return report?.purchases;
      case 'enrollments': return report?.enrollments;
      case 'profiles': return report?.profiles;
      default: return undefined;
    }
  }
  sum(rows?: Row[]) { return rows ? rows.reduce((n, r) => n + Number(r['count'] ?? 0), 0) : null; }
  number(n: number | null) { return n === null ? '—' : n.toLocaleString('fa-IR'); }
  load() {
    if (!this.canSeeReport()) return;
    this.loading.set(true); this.error.set('');
    this.api.report().subscribe({
      next: r => { this.report.set(r); this.loading.set(false); },
      error: e => { this.error.set(errorMessage(e)); this.loading.set(false); }
    });
  }
}
