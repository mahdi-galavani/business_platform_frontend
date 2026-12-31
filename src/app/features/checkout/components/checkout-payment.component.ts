import { Component, computed, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaymentMethod } from '../../../domain/models/commerce.models';
import { SiteConfigService } from '../../../domain/site.config';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-checkout-payment',
  imports: [FormsModule, IconComponent],
  templateUrl: './checkout-payment.component.html'
})
export class CheckoutPaymentComponent {
  readonly siteConfig = inject(SiteConfigService);
  readonly methods = input.required<PaymentMethod[]>();
  readonly selectedId = input<string | null>(null);
  readonly note = input<string>('');
  readonly acceptedTerms = input<boolean>(false);
  readonly busy = input<boolean>(false);
  readonly error = input<string>('');

  readonly selectMethod = output<PaymentMethod>();
  readonly noteChange = output<string>();
  readonly acceptedTermsChange = output<boolean>();
  readonly back = output<void>();
  readonly submit = output<void>();

  readonly activeMethod = computed(
    () => this.methods().find(m => m.id === this.selectedId()) ?? null
  );

  submitLabel(): string {
    const code = this.activeMethod()?.code;
    if (code === 'shaparak') return 'ثبت سفارش و انتقال به درگاه';
    if (code === 'card_to_card') return 'ثبت سفارش و ارسال کد پیگیری';
    return 'ثبت نهایی سفارش';
  }
}
