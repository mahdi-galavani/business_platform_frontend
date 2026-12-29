import { Component, computed, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaymentMethod } from '../../../domain/models/commerce.models';
import { SiteConfigService } from '../../../domain/site.config';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-checkout-payment',
  imports: [FormsModule, IconComponent],
  template: `
    <section class="ck-card">
      <header class="ck-card-head">
        <div>
          <h2>روش پرداخت و تأیید نهایی</h2>
          <p class="fd-muted-text">پس از ثبت سفارش، فاکتور و کد رهگیری بلافاصله صادر می‌شود.</p>
        </div>
      </header>

      <div class="ck-option-list">
        @for (method of methods(); track method.id) {
          <article
            class="ck-option-card"
            [class.is-selected]="selectedId() === method.id"
            role="button"
            tabindex="0"
            (click)="selectMethod.emit(method)"
            (keydown.enter)="selectMethod.emit(method)">
            <div class="ck-option-radio" aria-hidden="true"></div>
            <div class="ck-option-body">
              <div class="ck-option-top">
                <strong>{{ method.title }}</strong>
                @if (method.badge) {
                  <span class="ck-mini-tag">{{ method.badge }}</span>
                }
              </div>
              <p>{{ method.description }}</p>
            </div>
          </article>
        }
      </div>

      @if (activeMethod()?.bankDetails; as bank) {
        <div class="ck-bank-box">
          <strong>اطلاعات حساب کارگاه جهت واریز کارت‌به‌کارت</strong>
          <dl>
            <div><dt>بانک</dt><dd>{{ bank.bankName }}</dd></div>
            <div><dt>به‌نام</dt><dd>{{ bank.accountHolder }}</dd></div>
            <div><dt>شماره کارت</dt><dd class="tabular" dir="ltr">{{ bank.cardNumber }}</dd></div>
            <div><dt>شماره شبا</dt><dd class="tabular" dir="ltr">{{ bank.iban }}</dd></div>
          </dl>
        </div>
      }

      <div class="form-field ck-note-field">
        <label for="checkout-note">یادداشت سفارش (اختیاری)</label>
        <textarea
          id="checkout-note"
          rows="2"
          placeholder="توضیح درباره بسته‌بندی، زنگ آیفون یا ساعت حضور…"
          [value]="note()"
          (input)="noteChange.emit($any($event.target).value)"></textarea>
      </div>

      <label class="fd-check-row ck-terms">
        <input
          type="checkbox"
          [checked]="acceptedTerms()"
          (change)="acceptedTermsChange.emit($any($event.target).checked)">
        <span>{{ siteConfig.policies().termsLabel }}</span>
      </label>

      @if (error()) {
        <div class="notice" role="alert">{{ error() }}</div>
      }

      <footer class="ck-card-foot is-split">
        <button type="button" class="fd-btn fd-btn-secondary" (click)="back.emit()" [disabled]="busy()">
          <app-icon name="arrowRight"/>
          بازگشت به ارسال
        </button>
        <button
          type="button"
          class="fd-btn fd-btn-primary"
          [disabled]="!selectedId() || !acceptedTerms() || busy()"
          (click)="submit.emit()">
          {{ busy() ? 'در حال ثبت سفارش…' : submitLabel() }}
          <app-icon name="arrowLeft"/>
        </button>
      </footer>
    </section>
  `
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
