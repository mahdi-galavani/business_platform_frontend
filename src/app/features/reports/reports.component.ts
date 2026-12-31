import { GridActionsComponent } from '../../shared/ui/grid-actions.component';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformApi, Report, Row, errorMessage } from '../../core/api';
import { IconComponent } from '../../shared/ui/icon.component';
import { JalaliDatePickerComponent } from '../../shared/ui/jalali-date-picker.component';
import { formatJalaliValue } from '../../shared/date/jalali';
import { display, label } from '../../shared/formatting/labels';

@Component({
  selector: 'app-reports',
  imports: [GridActionsComponent, FormsModule, IconComponent, JalaliDatePickerComponent],
  templateUrl: './reports.component.html'
})
export class ReportsComponent {
  private api = inject(PlatformApi);
  data = signal<Report | null>(null);
  loading = signal(false);
  error = signal('');
  from = '';
  to = '';
  display = display;
  label = label;
  formatDate = (value: unknown) => formatJalaliValue(value, 'date');
  categories: { key: keyof Report; label: string }[] = [
    { key: 'sales', label: 'فروش' }, { key: 'purchases', label: 'خرید' },
    { key: 'enrollments', label: 'ثبت‌نام آموزشی' }, { key: 'profiles', label: 'پرونده‌ها' },
    { key: 'notifications', label: 'اعلان‌ها' }, { key: 'lowStockSnapshot', label: 'موجودی کم فعلی' },
    { key: 'outstandingSnapshot', label: 'تعهدات باز فعلی' }
  ];
  groups = computed(() => this.categories.flatMap(c => {
    const rows = this.data()?.[c.key];
    if (!Array.isArray(rows)) return [];
    const records = rows as Row[];
    const max = Math.max(1, ...records.map(r => Number(r['count'] ?? 0)));
    const bars = records.filter(r => typeof r['count'] === 'number').map(r => ({
      title: [r['status'], r['lifecycle'], r['channel'], r['currency']].filter(Boolean).join(' · ') || 'تعداد',
      count: Number(r['count']), width: Math.max(0, Number(r['count']) / max * 100)
    }));
    return [{ label: c.label, rows: records, columns: Object.keys(records[0] ?? {}), bars }];
  }));
  constructor() { this.load(); }
  load() {
    this.loading.set(true); this.error.set('');
    this.api.report(this.from || undefined, this.to || undefined).subscribe({
      next: r => { this.data.set(r); this.loading.set(false); },
      error: e => { this.error.set(errorMessage(e)); this.loading.set(false); }
    });
  }
}
