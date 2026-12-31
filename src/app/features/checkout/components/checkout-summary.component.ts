import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderItem, PricingBreakdown } from '../../../domain/models/commerce.models';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-checkout-summary',
  imports: [FormsModule, IconComponent],
  templateUrl: './checkout-summary.component.html'
})
export class CheckoutSummaryComponent {
  readonly items = input.required<OrderItem[]>();
  readonly pricing = input.required<PricingBreakdown>();
  readonly appliedCoupon = input<string>('');
  readonly couponMessage = input<string>('');
  readonly couponError = input<boolean>(false);

  readonly applyCoupon = output<string>();
  readonly removeCoupon = output<void>();

  couponDraft = '';

  onApply(): void {
    const code = this.couponDraft.trim();
    if (!code) return;
    this.applyCoupon.emit(code);
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
