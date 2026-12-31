import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DOMAIN_CONFIG } from '../../domain/config';
import { ORDER_STATUS_META, Order, OrderStatus } from '../../domain/models/commerce.models';
import { ORDER_REPOSITORY } from '../../domain/ports/repositories';
import { formatJalaliValue } from '../../shared/date/jalali';
import { IconComponent } from '../../shared/ui/icon.component';
import { PortalFooterComponent } from '../../shared/ui/portal-footer.component';
import { PortalHeaderComponent } from '../../shared/ui/portal-header.component';
import { ToastService } from '../../shared/ui/toast.service';
import { OrderDetailCardComponent } from './components/order-detail-card.component';

type StatusFilter = 'ALL' | 'ACTIVE' | 'DELIVERED' | 'CLOSED';

@Component({
  selector: 'app-orders',
  imports: [
    FormsModule,
    RouterLink,
    PortalHeaderComponent,
    PortalFooterComponent,
    IconComponent,
    OrderDetailCardComponent
  ],
  templateUrl: './orders.component.html'
})
export class OrdersComponent {
  readonly slug = input<string>(DOMAIN_CONFIG.defaultSiteSlug);
  private readonly route = inject(ActivatedRoute);
  private readonly orderRepo = inject(ORDER_REPOSITORY);
  private readonly toast = inject(ToastService);

  readonly activeSlug = computed(() => this.slug() || DOMAIN_CONFIG.defaultSiteSlug);
  readonly orders = signal<Order[]>([]);
  readonly statusFilter = signal<StatusFilter>('ALL');
  readonly selectedCode = signal<string>('');
  readonly actionBusy = signal<boolean>(false);

  lookupCode = '';

  readonly filterTabs: { id: StatusFilter; label: string }[] = [
    { id: 'ALL', label: 'همه سفارش‌ها' },
    { id: 'ACTIVE', label: 'در حال پردازش' },
    { id: 'DELIVERED', label: 'تحویل‌شده' },
    { id: 'CLOSED', label: 'لغو / مرجوعی' }
  ];

  readonly filteredOrders = computed(() => {
    const filter = this.statusFilter();
    const list = this.orders();
    if (filter === 'ALL') return list;
    if (filter === 'ACTIVE') {
      return list.filter(o =>
        ['PENDING_PAYMENT', 'AWAITING_VERIFICATION', 'PAID', 'PREPARING', 'SHIPPED'].includes(o.status)
      );
    }
    if (filter === 'DELIVERED') {
      return list.filter(o => o.status === 'DELIVERED');
    }
    return list.filter(o => ['CANCELLED', 'RETURN_REQUESTED', 'RETURNED'].includes(o.status));
  });

  readonly selectedOrder = computed(() => {
    const list = this.filteredOrders();
    const code = this.selectedCode();
    return list.find(o => o.orderCode === code) ?? list[0] ?? null;
  });

  constructor() {
    this.orderRepo.listOrders().subscribe({
      next: list => {
        this.orders.set(list);
        const qCode = this.route.snapshot.queryParamMap.get('code');
        if (qCode && list.some(o => o.orderCode.toUpperCase() === qCode.toUpperCase())) {
          this.selectedCode.set(qCode.toUpperCase());
        } else if (list.length > 0) {
          this.selectedCode.set(list[0].orderCode);
        }
      },
      error: err => this.toast.show(err?.message || 'دریافت فهرست سفارش‌ها انجام نشد.')
    });
  }

  lookupOrder(): void {
    const code = this.lookupCode.trim().toUpperCase();
    if (!code) return;
    this.orderRepo.getOrderByCode(code).subscribe({
      next: found => {
        if (!found) {
          this.toast.show('سفارشی با این کد رهگیری پیدا نشد.');
          return;
        }
        this.statusFilter.set('ALL');
        if (!this.orders().some(o => o.orderCode === found.orderCode)) {
          this.orders.update(list => [found, ...list]);
        }
        this.selectedCode.set(found.orderCode);
        this.lookupCode = '';
      },
      error: err => this.toast.show(err?.message || 'جست‌وجوی سفارش انجام نشد.')
    });
  }

  onCancel(event: { orderCode: string; reason: string }): void {
    this.actionBusy.set(true);
    this.orderRepo.cancelOrder(event.orderCode, event.reason).subscribe({
      next: updated => {
        this.replaceOrder(updated);
        this.actionBusy.set(false);
        this.toast.show(`سفارش ${updated.orderCode} لغو شد.`);
      },
      error: err => {
        this.actionBusy.set(false);
        this.toast.show(err?.message || 'امکان لغو این سفارش وجود ندارد.');
      }
    });
  }

  onReturn(event: { orderCode: string; reason: string; description: string }): void {
    this.actionBusy.set(true);
    this.orderRepo.submitReturnRequest(event.orderCode, event.reason, event.description).subscribe({
      next: ({ order }) => {
        this.replaceOrder(order);
        this.actionBusy.set(false);
        this.toast.show('درخواست مرجوعی شما با موفقیت ثبت شد.');
      },
      error: err => {
        this.actionBusy.set(false);
        this.toast.show(err?.message || 'ثبت درخواست مرجوعی انجام نشد.');
      }
    });
  }

  meta(status: OrderStatus) {
    return ORDER_STATUS_META[status];
  }

  formatDate(value: string): string {
    return formatJalaliValue(value, 'date');
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  private replaceOrder(updated: Order): void {
    this.orders.update(list => list.map(o => (o.orderCode === updated.orderCode ? updated : o)));
  }
}
