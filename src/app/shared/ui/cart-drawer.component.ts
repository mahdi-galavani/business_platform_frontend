import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService, FREE_SHIPPING_THRESHOLD } from '../../core/cart.service';
import { DOMAIN_CONFIG } from '../../domain/config';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, IconComponent],
  templateUrl: './cart-drawer.component.html'
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  readonly freeThreshold = FREE_SHIPPING_THRESHOLD;

  activeSlug(): string {
    const match = /^\/site\/([^/?#]+)/.exec(this.router.url);
    return match ? decodeURIComponent(match[1]) : DOMAIN_CONFIG.defaultSiteSlug;
  }

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }

  goToCheckout(): void {
    const slug = this.activeSlug();
    this.close();
    this.router.navigate(['/site', slug, 'checkout']);
  }

  close(): void {
    this.cart.closeDrawer();
  }
}
