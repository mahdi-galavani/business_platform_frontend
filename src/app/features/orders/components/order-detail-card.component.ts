import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ORDER_STATUS_META, Order } from '../../../domain/models/commerce.models';
import { formatJalaliValue } from '../../../shared/date/jalali';
import { IconComponent } from '../../../shared/ui/icon.component';
import { OrderTimelineComponent } from './order-timeline.component';

@Component({
  selector: 'app-order-detail-card',
  imports: [FormsModule, IconComponent, OrderTimelineComponent],
  templateUrl: './order-detail-card.component.html'
})
export class OrderDetailCardComponent {
  readonly order = input.required<Order>();
  readonly busy = input<boolean>(false);

  readonly cancel = output<{ orderCode: string; reason: string }>();
  readonly returnSubmit = output<{ orderCode: string; reason: string; description: string }>();

  readonly activeAction = signal<'none' | 'cancel' | 'return'>('none');
  cancelReason = 'تغییر در انتخاب کالاها';
  returnReason = 'آسیب‌دیدگی در ارسال';
  returnDescription = '';

  readonly statusMeta = computed(() => ORDER_STATUS_META[this.order().status]);

  readonly canCancel = computed(() =>
    ['PENDING_PAYMENT', 'AWAITING_VERIFICATION', 'PAID', 'PREPARING'].includes(this.order().status)
  );

  readonly canReturn = computed(
    () => this.order().status === 'DELIVERED' && !this.order().returnRequest
  );

  paymentStatusLabel(): string {
    const map: Record<Order['payment']['status'], string> = {
      PENDING: 'در انتظار پرداخت',
      PAID: 'پرداخت‌شده',
      FAILED: 'ناموفق',
      AWAITING_VERIFICATION: 'در انتظار تأیید حسابداری'
    };
    return map[this.order().payment.status];
  }

  toggleAction(kind: 'cancel' | 'return'): void {
    this.activeAction.set(this.activeAction() === kind ? 'none' : kind);
  }

  submitCancel(): void {
    this.cancel.emit({ orderCode: this.order().orderCode, reason: this.cancelReason });
    this.activeAction.set('none');
  }

  submitReturn(): void {
    if (!this.returnDescription.trim()) return;
    this.returnSubmit.emit({
      orderCode: this.order().orderCode,
      reason: this.returnReason,
      description: this.returnDescription.trim()
    });
    this.returnDescription = '';
    this.activeAction.set('none');
  }

  printInvoice(): void {
    if (typeof window !== 'undefined') window.print();
  }

  formatDate(value: string): string {
    return formatJalaliValue(value, 'date');
  }

  formatDateTime(value: string): string {
    return formatJalaliValue(value, 'datetime');
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
