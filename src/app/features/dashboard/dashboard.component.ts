import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformApi, Report, Row, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { IconComponent } from '../../shared/ui/icon.component';
import { linkFor } from '../../layout/navigation';

@Component({
  imports: [RouterLink, IconComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  private api = inject(PlatformApi);
  private auth = inject(AuthSession);
  report = signal<Report | null>(null);
  loading = signal(false);
  error = signal('');
  linkFor = linkFor;
  private readonly allCards = [
    { key: 'commerce', label: 'فروش و انبار', icon: 'box', desc: 'کالا، موجودی و سفارش‌ها' },
    { key: 'academy', label: 'آکادمی', icon: 'book', desc: 'دوره‌ها و ثبت‌نام‌ها' },
    { key: 'crm', label: 'ارتباط با مشتری', icon: 'users', desc: 'پرونده‌ها و پیگیری‌ها' },
    { key: 'finance', label: 'امور مالی', icon: 'wallet', desc: 'تعهدات و دریافت و پرداخت' },
    { key: 'users', label: 'مدیریت کاربران', icon: 'shield', desc: 'کاربران، نقش‌ها و دسترسی‌ها', permission: 'tenant.access.manage' }
  ];
  cards = computed(() => this.allCards.filter(card => !card.permission || this.auth.hasPermission(card.permission)));
  metrics = computed(() => {
    const r = this.report();
    return [
      { label: 'سفارش‌های فروش', icon: 'cart', value: this.sum(r?.sales), tone: 'mint' },
      { label: 'سفارش‌های خرید', icon: 'briefcase', value: this.sum(r?.purchases), tone: 'sand' },
      { label: 'ثبت‌نام‌های آموزشی', icon: 'book', value: this.sum(r?.enrollments), tone: 'blue' },
      { label: 'پرونده‌های مشتری', icon: 'users', value: this.sum(r?.profiles), tone: 'rose' }
    ];
  });
  constructor() { this.load(); }
  sum(rows?: Row[]) { return rows ? rows.reduce((n, r) => n + Number(r['count'] ?? 0), 0) : null; }
  number(n: number | null) { return n === null ? '—' : n.toLocaleString('fa-IR'); }
  load() {
    this.loading.set(true); this.error.set('');
    this.api.report().subscribe({
      next: r => { this.report.set(r); this.loading.set(false); },
      error: e => { this.error.set(errorMessage(e)); this.loading.set(false); }
    });
  }
}
