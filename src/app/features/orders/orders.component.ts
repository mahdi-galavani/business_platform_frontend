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
  template: `
    <div class="fd-page">
      <app-portal-header [slug]="activeSlug()"/>

      <main class="ck-main">
        <div class="fd-container">
          <div class="ck-page-head ord-no-print">
            <div>
              <a class="ck-back-link" [routerLink]="['/site', activeSlug(), 'shop']">
                <app-icon name="arrowRight"/>
                بازگشت به فروشگاه
              </a>
              <h1>سوابق و پیگیری سفارش‌ها</h1>
            </div>

            <form class="ord-lookup-form" (ngSubmit)="lookupOrder()">
              <input
                name="lookup"
                dir="ltr"
                [(ngModel)]="lookupCode"
                placeholder="کد سفارش (مثلاً FDG-1405-1001)">
              <button type="submit" class="fd-btn fd-btn-primary">پیگیری</button>
            </form>
          </div>

          <div class="ord-filter-bar ord-no-print" role="tablist" aria-label="فیلتر وضعیت سفارش‌ها">
            @for (tab of filterTabs; track tab.id) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="statusFilter() === tab.id"
                [class.is-active]="statusFilter() === tab.id"
                (click)="statusFilter.set(tab.id)">
                {{ tab.label }}
              </button>
            }
          </div>

          @if (filteredOrders().length === 0) {
            <section class="ck-empty-state">
              <div class="ck-empty-icon"><app-icon name="box"/></div>
              <h2>سفارشی در این دسته پیدا نشد</h2>
              <p class="fd-muted-text">می‌توانید فیلتر وضعیت را تغییر دهید یا از فروشگاه خرید جدیدی ثبت کنید.</p>
              <a class="fd-btn fd-btn-primary" [routerLink]="['/site', activeSlug(), 'shop']">
                ورود به فروشگاه
              </a>
            </section>
          } @else {
            <div class="ord-layout">
              <aside class="ord-list ord-no-print" aria-label="فهرست سفارش‌ها">
                @for (ord of filteredOrders(); track ord.orderCode) {
                  <button
                    type="button"
                    class="ord-list-item"
                    [class.is-selected]="selectedOrder()?.orderCode === ord.orderCode"
                    (click)="selectedCode.set(ord.orderCode)">
                    <div class="ord-list-top">
                      <strong class="tabular" dir="ltr">{{ ord.orderCode }}</strong>
                      <span class="ord-status-tag" [attr.data-tone]="meta(ord.status).tone">
                        {{ meta(ord.status).label }}
                      </span>
                    </div>
                    <div class="ord-list-bottom tabular">
                      <span>{{ formatDate(ord.createdAt) }}</span>
                      <strong>{{ money(ord.pricing.total) }} تومان</strong>
                    </div>
                    <small>{{ ord.items.length.toLocaleString('fa-IR') }} قلم کالا · {{ ord.shipping.methodTitle }}</small>
                  </button>
                }
              </aside>

              <div class="ord-detail-pane">
                @if (selectedOrder(); as current) {
                  <app-order-detail-card
                    [order]="current"
                    [busy]="actionBusy()"
                    (cancel)="onCancel($event)"
                    (returnSubmit)="onReturn($event)"/>
                }
              </div>
            </div>
          }
        </div>
      </main>

      <app-portal-footer [slug]="activeSlug()"/>
    </div>
  `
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
