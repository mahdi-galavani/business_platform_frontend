import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SavedAddress } from '../../../domain/models/commerce.models';
import { ADDRESS_REPOSITORY } from '../../../domain/ports/repositories';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-checkout-address',
  imports: [FormsModule, IconComponent],
  templateUrl: './checkout-address.component.html'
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
