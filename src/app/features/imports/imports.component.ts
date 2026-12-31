import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { Component, inject, signal } from '@angular/core';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { IconComponent } from '../../shared/ui/icon.component';
import { display } from '../../shared/formatting/labels';

@Component({
  imports: [GridActionsComponent, IconComponent],
  templateUrl: './imports.component.html'
})
export class ImportsComponent {
  private readonly feedback = inject(OperationFeedback);
  private api = inject(PlatformApi);
  types = [{ key: 'PRODUCTS', label: 'کالاها' }, { key: 'SUPPLIERS', label: 'تأمین‌کنندگان' }, { key: 'COURSES', label: 'دوره‌ها' }];
  type = signal('PRODUCTS');
  file = signal<File | null>(null);
  batch = signal<Row | null>(null);
  batches = signal<Row[]>([]);
  rows = signal<Row[]>([]);
  busy = signal(false);
  error = signal('');
  message = signal('');
  display = display;
  constructor() { this.list(); }
  list() {
    this.api.get<Row[]>('/data-import').subscribe({
      next: r => this.batches.set(r),
      error: e => this.error.set(errorMessage(e))
    });
  }
  changeType(type: string) { this.type.set(type); this.batch.set(null); this.rows.set([]); this.message.set(''); }
  chooseFile(event: Event) {
    this.file.set((event.target as HTMLInputElement).files?.[0] ?? null);
    this.batch.set(null); this.rows.set([]); this.error.set(''); this.message.set('');
  }
  preview() {
    const file = this.file();
    if (!file || this.busy()) return;
    if (file.size > 1024 * 1024 || !/\.(csv|xls|xlsx)$/i.test(file.name)) {
      this.error.set('فایل CSV یا Excel حداکثر یک مگابایت انتخاب کنید.'); return;
    }
    this.busy.set(true); this.error.set(''); this.message.set('');
    this.api.preview(this.type(), file).subscribe({
      next: r => { this.batch.set(r); this.busy.set(false); this.details(String(r['id'])); this.list(); },
      error: e => { this.feedback.show(errorMessage(e), true); this.busy.set(false); }
    });
  }
  details(id: string) {
    this.rows.set([]);
    this.api.get<Row[]>('/data-import/' + encodeURIComponent(id) + '/rows').subscribe({
      next: r => this.rows.set(r), error: e => this.error.set(errorMessage(e))
    });
  }
  select(batch: Row) { this.batch.set(batch); this.error.set(''); this.message.set(''); this.details(String(batch['id'])); }
  commit() {
    const batch = this.batch();
    if (!batch || batch['status'] !== 'PREVIEW' || this.busy()) return;
    this.busy.set(true); this.error.set('');
    this.api.send<Row>('POST', '/data-import/' + encodeURIComponent(String(batch['id'])) + '/commit').subscribe({
      next: r => {
        this.batch.set(r); this.busy.set(false);
        this.feedback.show(r['status'] === 'COMMITTED' ? 'داده‌ها ثبت شدند.' : 'ثبت انجام نشد. خطاهای ردیف‌ها را بررسی کنید.', r['status'] !== 'COMMITTED');
        this.details(String(r['id'])); this.list();
      },
      error: e => { this.busy.set(false); this.feedback.show(errorMessage(e), true); }
    });
  }
  template() {
    this.api.template(this.type()).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = 'template-' + this.type().toLowerCase() + '.csv'; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      error: e => this.error.set(errorMessage(e))
    });
  }
}
