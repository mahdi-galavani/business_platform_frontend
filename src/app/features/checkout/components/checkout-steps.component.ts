import { Component, input, output } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon.component';

export type CheckoutStep = 1 | 2 | 3;

@Component({
  selector: 'app-checkout-steps',
  imports: [IconComponent],
  templateUrl: './checkout-steps.component.html'
})
export class CheckoutStepsComponent {
  readonly current = input.required<CheckoutStep>();
  readonly maxReached = input.required<CheckoutStep>();
  readonly select = output<CheckoutStep>();

  readonly steps: { id: CheckoutStep; title: string; hint: string }[] = [
    { id: 1, title: 'نشانی تحویل', hint: 'گیرنده و محل دریافت' },
    { id: 2, title: 'شیوه و زمان ارسال', hint: 'پیک، پست یا حضوری' },
    { id: 3, title: 'پرداخت و ثبت نهایی', hint: 'بررسی و انتخاب درگاه' }
  ];
}
