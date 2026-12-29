import { Component, input, output } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon.component';

export type CheckoutStep = 1 | 2 | 3;

@Component({
  selector: 'app-checkout-steps',
  imports: [IconComponent],
  template: `
    <nav class="ck-steps" aria-label="مراحل تسویه حساب">
      @for (item of steps; track item.id) {
        <button
          type="button"
          class="ck-step"
          [class.is-active]="current() === item.id"
          [class.is-done]="current() > item.id"
          [disabled]="item.id > maxReached()"
          (click)="select.emit(item.id)">
          <span class="ck-step-num tabular">
            @if (current() > item.id) {
              <app-icon name="check"/>
            } @else {
              {{ item.id.toLocaleString('fa-IR') }}
            }
          </span>
          <span class="ck-step-text">
            <strong>{{ item.title }}</strong>
            <small>{{ item.hint }}</small>
          </span>
        </button>
      }
    </nav>
  `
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
