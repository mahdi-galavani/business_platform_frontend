import { Component, effect, inject, input, output, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FandoghProduct, ProductReview } from '../../../domain/models/commerce.models';
import { STOREFRONT_REPOSITORY } from '../../../domain/ports/repositories';
import { formatJalaliValue } from '../../../shared/date/jalali';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-product-modal',
  imports: [FormsModule, IconComponent],
  templateUrl: './shop-product-modal.component.html'
})
export class ShopProductModalComponent {
  private readonly storefront = inject(STOREFRONT_REPOSITORY);

  readonly slug = input.required<string>();
  readonly product = input.required<FandoghProduct>();
  readonly related = input<FandoghProduct[]>([]);

  readonly close = output<void>();
  readonly addToCart = output<{ product: FandoghProduct; variant: string; quantity: number }>();
  readonly selectRelated = output<FandoghProduct>();

  readonly currentPhoto = signal('');
  readonly selectedVariant = signal('');
  readonly quantity = signal(1);
  readonly reviews = signal<ProductReview[]>([]);
  readonly showReviewForm = signal(false);
  readonly reviewBusy = signal(false);

  reviewAuthor = '';
  reviewRating = 5;
  reviewComment = '';
  readonly reviewError = signal('');

  constructor() {
    effect(() => {
      const p = this.product();
      this.currentPhoto.set(p.image ?? '');
      const s = this.slug();
      untracked(() => {
        this.selectedVariant.set(p.variants[0] ?? '');
        this.quantity.set(1);
        this.showReviewForm.set(false);
        this.storefront.getProductReviews(s, p.id).subscribe(list => this.reviews.set(list));
      });
    });
  }

  onAdd(): void {
    this.addToCart.emit({
      product: this.product(),
      variant: this.selectedVariant(),
      quantity: this.quantity()
    });
    this.close.emit();
  }

  submitReview(): void {
    if (!this.reviewAuthor.trim() || !this.reviewComment.trim() || this.reviewBusy()) return;
    this.reviewBusy.set(true);
    this.reviewError.set('');
    this.storefront
      .addProductReview(this.slug(), this.product().id, {
        authorName: this.reviewAuthor,
        rating: Number(this.reviewRating),
        comment: this.reviewComment
      })
      .subscribe({
        next: created => {
          this.reviews.update(list => [created, ...list]);
          this.reviewAuthor = '';
          this.reviewComment = '';
          this.reviewRating = 5;
          this.showReviewForm.set(false);
          this.reviewBusy.set(false);
        },
        error: err => {
          this.reviewBusy.set(false);
          this.reviewError.set(err?.message || 'ثبت دیدگاه انجام نشد.');
        }
      });
  }

  formatDate(value: string): string {
    return formatJalaliValue(value, 'date');
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
