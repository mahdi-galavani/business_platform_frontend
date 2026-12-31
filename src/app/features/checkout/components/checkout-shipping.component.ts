import { Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ShippingMethod } from '../../../domain/models/commerce.models';
import { IconComponent } from '../../../shared/ui/icon.component';
import { JalaliDatePickerComponent } from '../../../shared/ui/jalali-date-picker.component';

@Component({
  selector: 'app-checkout-shipping',
  imports: [FormsModule, IconComponent, JalaliDatePickerComponent],
  templateUrl: './checkout-shipping.component.html'
})
export class CheckoutShippingComponent {
  readonly methods = input.required<ShippingMethod[]>();
  readonly subtotal = input.required<number>();
  readonly selectedId = input<string | null>(null);
  readonly deliveryDate = input<string>('');
  readonly timeSlot = input<string>('');
  readonly freeShippingByCoupon = input<boolean>(false);

  readonly selectMethod = output<ShippingMethod>();
  readonly deliveryDateChange = output<string>();
  readonly timeSlotChange = output<string>();
  readonly back = output<void>();
  readonly next = output<void>();

  readonly activeMethod = computed(
    () => this.methods().find(m => m.id === this.selectedId()) ?? null
  );

  feeLabel(method: ShippingMethod): string {
    if (method.baseFee === 0) return 'رایگان';
    if (this.freeShippingByCoupon()) return 'رایگان (کد تخفیف)';
    if (method.freeOver !== undefined && this.subtotal() >= method.freeOver) return 'رایگان';
    return `${method.baseFee.toLocaleString('fa-IR')} تومان`;
  }
}
