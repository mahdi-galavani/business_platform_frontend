import { Component, effect, inject, input, output, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FandoghProduct, ProductReview } from '../../../domain/models/commerce.models';
import { STOREFRONT_REPOSITORY } from '../../../domain/ports/repositories';
import { formatJalaliValue } from '../../../shared/date/jalali';
import { IconComponent } from '../../../shared/ui/icon.component';

@Component({
  selector: 'app-shop-product-modal',
  imports: [FormsModule, IconComponent],
  template: `
    <div class="fd-modal-scrim" (click)="close.emit()">
      <article
        class="fd-detail-modal"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="product().name"
        (click)="$event.stopPropagation()">
        <button type="button" class="fd-modal-close" aria-label="بستن جزئیات" (click)="close.emit()">
          <app-icon name="close"/>
        </button>

        <div class="fd-detail-media">
          @if (product().image) {
            <img [src]="product().image" [alt]="product().name" referrerpolicy="no-referrer">
          } @else {
            <div class="fd-media-fallback is-large" [attr.data-tone]="product().visualTone">
              <span class="fd-fallback-cat">{{ product().category }}</span>
              <strong class="fd-fallback-name">{{ product().name }}</strong>
            </div>
          }
        </div>

        <div class="fd-detail-content">
          <div class="fd-meta-line">
            <span>{{ product().category }}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">امتیاز {{ product().rating }} ({{ product().reviews.toLocaleString('fa-IR') }} دیدگاه)</span>
            <span aria-hidden="true">·</span>
            <span>{{ product().inStock ? 'موجود در انبار' : 'ناموجود' }}</span>
          </div>

          <h2>{{ product().name }}</h2>
          <p class="fd-detail-desc">{{ product().description }}</p>

          <div class="fd-detail-price tabular">
            @if (product().oldPrice; as old) {
              <del>{{ money(old) }} تومان</del>
            }
            <strong>{{ money(product().price) }} <small>تومان</small></strong>
          </div>

          @if (product().variants.length) {
            <div class="fd-variant-block">
              <span class="fd-filter-label">انتخاب نوع / وزن</span>
              <div class="fd-variant-options">
                @for (v of product().variants; track v) {
                  <button
                    type="button"
                    [class.is-active]="selectedVariant() === v"
                    (click)="selectedVariant.set(v)">
                    {{ v }}
                  </button>
                }
              </div>
            </div>
          }

          <div class="fd-purchase-row">
            <div class="fd-qty-control is-large">
              <button type="button" aria-label="کاهش تعداد" (click)="quantity.set(quantity() > 1 ? quantity() - 1 : 1)">
                <app-icon name="minus"/>
              </button>
              <span class="tabular">{{ quantity().toLocaleString('fa-IR') }}</span>
              <button type="button" aria-label="افزایش تعداد" (click)="quantity.set(quantity() + 1)">
                <app-icon name="plus"/>
              </button>
            </div>

            <button
              type="button"
              class="fd-btn fd-btn-primary fd-buy-cta"
              [disabled]="!product().inStock"
              (click)="onAdd()">
              {{ product().inStock ? 'افزودن به سبد خرید' : 'فعلاً ناموجود' }}
            </button>
          </div>

          <div class="fd-spec-list">
            <h3>مشخصات فنی</h3>
            <dl>
              @for (spec of product().specs; track spec.label) {
                <div>
                  <dt>{{ spec.label }}</dt>
                  <dd class="tabular">{{ spec.value }}</dd>
                </div>
              }
            </dl>
          </div>

          <div class="fd-benefits">
            @for (b of product().benefits; track b) {
              <span><app-icon name="check"/> {{ b }}</span>
            }
          </div>

          <div class="fd-reviews-block">
            <div class="fd-reviews-head">
              <h3>دیدگاه خریداران</h3>
              <button type="button" class="fd-filter-reset-link" (click)="showReviewForm.set(!showReviewForm())">
                {{ showReviewForm() ? 'انصراف' : 'ثبت دیدگاه' }}
              </button>
            </div>

            @if (showReviewForm()) {
              <form class="fd-review-form" (ngSubmit)="submitReview()">
                <div class="fd-review-row">
                  <input name="author" required placeholder="نام شما" [(ngModel)]="reviewAuthor">
                  <select name="rating" [(ngModel)]="reviewRating" aria-label="امتیاز">
                    <option [ngValue]="5">۵ از ۵</option>
                    <option [ngValue]="4">۴ از ۵</option>
                    <option [ngValue]="3">۳ از ۵</option>
                    <option [ngValue]="2">۲ از ۵</option>
                    <option [ngValue]="1">۱ از ۵</option>
                  </select>
                </div>
                <textarea name="comment" rows="2" required placeholder="تجربه خود را از این محصول بنویسید…" [(ngModel)]="reviewComment"></textarea>
                @if (reviewError()) {
                  <p class="fd-review-error" role="alert">{{ reviewError() }}</p>
                }
                <button type="submit" class="fd-btn fd-btn-secondary" [disabled]="reviewBusy()">
                  {{ reviewBusy() ? 'در حال ثبت…' : 'ارسال دیدگاه' }}
                </button>
              </form>
            }

            @for (rev of reviews(); track rev.id) {
              <article class="fd-review-item">
                <div class="fd-review-meta">
                  <strong>{{ rev.authorName }}</strong>
                  @if (rev.verifiedPurchase) {
                    <span class="fd-review-verified">خریدار</span>
                  }
                  <span class="tabular">{{ rev.rating.toLocaleString('fa-IR') }} / ۵</span>
                  <small class="tabular">{{ formatDate(rev.createdAt) }}</small>
                </div>
                <p>{{ rev.comment }}</p>
              </article>
            } @empty {
              <p class="fd-muted-text">هنوز دیدگاهی ثبت نشده است. اولین نفر باشید.</p>
            }
          </div>

          @if (related().length) {
            <div class="fd-related-strip">
              <h3>محصولات مکمل</h3>
              <div class="fd-related-grid">
                @for (rel of related(); track rel.id) {
                  <button type="button" class="fd-related-item" (click)="selectRelated.emit(rel)">
                    <strong>{{ rel.name }}</strong>
                    <span class="tabular">{{ money(rel.price) }} تومان</span>
                  </button>
                }
              </div>
            </div>
          }
        </div>
      </article>
    </div>
  `
})
export class ShopProductModalComponent {
  private readonly storefront = inject(STOREFRONT_REPOSITORY);

  readonly slug = input.required<string>();
  readonly product = input.required<FandoghProduct>();
  readonly related = input<FandoghProduct[]>([]);

  readonly close = output<void>();
  readonly addToCart = output<{ product: FandoghProduct; variant: string; quantity: number }>();
  readonly selectRelated = output<FandoghProduct>();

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
