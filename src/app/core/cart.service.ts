import { Injectable, computed, signal } from '@angular/core';
import { OrderItem } from '../domain/models/commerce.models';

export interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image?: string;
  variant?: string;
  quantity: number;
  unitLabel: string;
}

const CART_KEY = 'fandogh.cart.v1';
const WISHLIST_KEY = 'fandogh.wishlist.v1';
const COUPON_KEY = 'fandogh.coupon.v1';
export const FREE_SHIPPING_THRESHOLD = 1800000;
export const STANDARD_SHIPPING_FEE = 85000;

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.loadCart());
  readonly wishlist = signal<string[]>(this.loadWishlist());
  readonly appliedCoupon = signal<string>(this.loadCoupon());
  readonly drawerOpen = signal<boolean>(false);

  readonly itemCount = computed(() =>
    this.items().reduce((total, item) => total + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((total, item) => total + item.price * item.quantity, 0)
  );

  readonly totalSavings = computed(() =>
    this.items().reduce((total, item) => {
      if (!item.oldPrice || item.oldPrice <= item.price) return total;
      return total + (item.oldPrice - item.price) * item.quantity;
    }, 0)
  );

  readonly shippingFee = computed(() => {
    if (this.items().length === 0) return 0;
    return this.subtotal() >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  });

  readonly remainingForFreeShipping = computed(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - this.subtotal())
  );

  readonly freeShippingProgress = computed(() =>
    Math.min(100, Math.round((this.subtotal() / FREE_SHIPPING_THRESHOLD) * 100))
  );

  readonly total = computed(() => this.subtotal() + this.shippingFee());

  add(item: Omit<CartItem, 'quantity'>, quantity = 1): void {
    const qty = Math.max(1, quantity);
    this.items.update(current => {
      const idx = current.findIndex(x => x.id === item.id && x.variant === item.variant);
      let next: CartItem[];
      if (idx >= 0) {
        next = current.map((x, i) => (i === idx ? { ...x, quantity: x.quantity + qty } : x));
      } else {
        next = [...current, { ...item, quantity: qty }];
      }
      this.saveCart(next);
      return next;
    });
  }

  setQuantity(id: string, variant: string | undefined, quantity: number): void {
    this.items.update(current => {
      const next =
        quantity <= 0
          ? current.filter(x => !(x.id === id && x.variant === variant))
          : current.map(x => (x.id === id && x.variant === variant ? { ...x, quantity } : x));
      this.saveCart(next);
      return next;
    });
  }

  remove(id: string, variant: string | undefined): void {
    this.setQuantity(id, variant, 0);
  }

  clear(): void {
    this.items.set([]);
    this.saveCart([]);
    this.setCoupon('');
  }

  setCoupon(code: string): void {
    const normalized = code.trim().toUpperCase();
    this.appliedCoupon.set(normalized);
    try {
      if (typeof localStorage !== 'undefined') {
        if (normalized) localStorage.setItem(COUPON_KEY, normalized);
        else localStorage.removeItem(COUPON_KEY);
      }
    } catch {
      // ignore
    }
  }

  toOrderItems(): OrderItem[] {
    return this.items().map(item => ({
      productId: item.id,
      name: item.name,
      category: item.category,
      variant: item.variant,
      unitPrice: item.price,
      oldPrice: item.oldPrice,
      quantity: item.quantity,
      lineTotal: item.price * item.quantity,
      image: item.image
    }));
  }

  toggleWishlist(id: string): boolean {
    let added = false;
    this.wishlist.update(list => {
      if (list.includes(id)) {
        added = false;
        const next = list.filter(x => x !== id);
        this.saveWishlist(next);
        return next;
      }
      added = true;
      const next = [...list, id];
      this.saveWishlist(next);
      return next;
    });
    return added;
  }

  isWishlisted(id: string): boolean {
    return this.wishlist().includes(id);
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  private loadCart(): CartItem[] {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CART_KEY) : null;
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private saveCart(items: CartItem[]): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  private loadWishlist(): string[] {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(WISHLIST_KEY) : null;
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }

  private saveWishlist(ids: string[]): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
    } catch {
      // ignore
    }
  }

  private loadCoupon(): string {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(COUPON_KEY) ?? '' : '';
    } catch {
      return '';
    }
  }
}
