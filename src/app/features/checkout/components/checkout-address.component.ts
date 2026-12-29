import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SavedAddress } from '../../../domain/models/commerce.models';
import { ADDRESS_REPOSITORY } from '../../../domain/ports/repositories';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-checkout-address',
  imports: [FormsModule, IconComponent],
  template: `
    <section class="ck-card">
      <header class="ck-card-head">
        <div>
          <h2>نشانی تحویل سفارش</h2>
          <p class="fd-muted-text">یکی از نشانی‌های ذخیره‌شده را انتخاب کنید یا نشانی جدید بیفزایید.</p>
        </div>
        <button type="button" class="fd-btn fd-btn-secondary" (click)="showForm.set(!showForm())">
          <app-icon [name]="showForm() ? 'close' : 'plus'"/>
          <span>{{ showForm() ? 'انصراف' : 'نشانی جدید' }}</span>
        </button>
      </header>

      @if (showForm()) {
        <form class="ck-address-form" (ngSubmit)="saveNewAddress()">
          <div class="form-grid">
            <label>
              عنوان نشانی
              <input name="label" required [(ngModel)]="draft.label" placeholder="مثلاً منزل یا کارگاه">
            </label>
            <label>
              نام و نام خانوادگی گیرنده
              <input name="recipientName" required [(ngModel)]="draft.recipientName" placeholder="نام کامل">
            </label>
            <label>
              شماره موبایل
              <input name="phone" required dir="ltr" [(ngModel)]="draft.phone" placeholder="09120000000">
            </label>
            <label>
              کد پستی ۱۰ رقمی
              <input name="postalCode" required dir="ltr" [(ngModel)]="draft.postalCode" placeholder="1998714521">
            </label>
            <label>
              استان
              <input name="province" required [(ngModel)]="draft.province" placeholder="تهران">
            </label>
            <label>
              شهر
              <input name="city" required [(ngModel)]="draft.city" placeholder="تهران">
            </label>
            <label class="full-field">
              نشانی کامل
              <textarea name="streetAddress" rows="2" required [(ngModel)]="draft.streetAddress" placeholder="خیابان، کوچه، پلاک، واحد"></textarea>
            </label>
          </div>
          <label class="fd-check-row">
            <input type="checkbox" name="isDefault" [(ngModel)]="draft.isDefault">
            <span>به‌عنوان نشانی پیش‌فرض ذخیره شود</span>
          </label>
          <div class="ck-form-actions">
            <button type="submit" class="fd-btn fd-btn-primary" [disabled]="saving()">
              {{ saving() ? 'در حال ذخیره…' : 'ذخیره و انتخاب نشانی' }}
            </button>
          </div>
        </form>
      }

      <div class="ck-option-list">
        @for (addr of addresses(); track addr.id) {
          <article
            class="ck-option-card"
            [class.is-selected]="selectedId() === addr.id"
            role="button"
            tabindex="0"
            (click)="select.emit(addr)"
            (keydown.enter)="select.emit(addr)">
            <div class="ck-option-radio" aria-hidden="true"></div>
            <div class="ck-option-body">
              <div class="ck-option-top">
                <strong>{{ addr.label }}</strong>
                @if (addr.isDefault) {
                  <span class="ck-mini-tag">پیش‌فرض</span>
                }
              </div>
              <p>{{ addr.province }}، {{ addr.city }} — {{ addr.streetAddress }}</p>
              <small class="tabular">
                {{ addr.recipientName }} · {{ addr.phone }} · کد پستی {{ addr.postalCode }}
              </small>
            </div>
            <button
              type="button"
              class="fd-icon-action"
              aria-label="حذف نشانی"
              (click)="remove($event, addr.id)">
              <app-icon name="trash"/>
            </button>
          </article>
        } @empty {
          <p class="fd-muted-text">هنوز نشانی ثبت نشده است. لطفاً یک نشانی جدید وارد کنید.</p>
        }
      </div>

      <footer class="ck-card-foot">
        <button type="button" class="fd-btn fd-btn-primary" [disabled]="!selectedId()" (click)="next.emit()">
          ادامه و انتخاب شیوه ارسال
          <app-icon name="arrowLeft"/>
        </button>
      </footer>
    </section>
  `
})
export class CheckoutAddressComponent {
  private readonly addressRepo = inject(ADDRESS_REPOSITORY);

  readonly addresses = input.required<SavedAddress[]>();
  readonly selectedId = input<string | null>(null);

  readonly select = output<SavedAddress>();
  readonly addressesChanged = output<SavedAddress[]>();
  readonly next = output<void>();

  readonly showForm = signal(false);
  readonly saving = signal(false);

  draft = this.emptyDraft();

  saveNewAddress(): void {
    if (!this.draft.recipientName.trim() || !this.draft.phone.trim() || !this.draft.streetAddress.trim()) {
      return;
    }
    this.saving.set(true);
    this.addressRepo.saveAddress({ ...this.draft }).subscribe({
      next: saved => {
        this.addressRepo.listAddresses().subscribe(list => {
          this.addressesChanged.emit(list);
          this.select.emit(saved);
          this.draft = this.emptyDraft();
          this.showForm.set(false);
          this.saving.set(false);
        });
      },
      error: () => this.saving.set(false)
    });
  }

  remove(event: Event, id: string): void {
    event.stopPropagation();
    this.addressRepo.deleteAddress(id).subscribe(() => {
      this.addressRepo.listAddresses().subscribe(list => this.addressesChanged.emit(list));
    });
  }

  private emptyDraft() {
    return {
      label: '',
      recipientName: '',
      phone: '',
      province: 'تهران',
      city: 'تهران',
      streetAddress: '',
      postalCode: '',
      isDefault: false
    };
  }
}
