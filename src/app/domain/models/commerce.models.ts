export type CurrencyCode = 'IRT' | 'IRR';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string; // ISO-8601 timestamp
  verifiedPurchase: boolean;
}

export interface FandoghProduct {
  gallery?: string[];
  id: string;
  sku?: string;
  name: string;
  category: string;
  subtitle: string;
  type: string;
  price: number;
  oldPrice?: number;
  rating: string;
  reviews: number;
  tag?: string;
  inStock: boolean;
  stockCount: number;
  image?: string;
  visualTone: 'cocoa' | 'linen' | 'brass' | 'amber' | 'stone' | 'sage';
  variants: string[];
  specs: ProductSpec[];
  benefits: string[];
  description: string;
}

export interface FandoghCourse {
  deposit?: number;
  gallery?: string[];
  id: string;
  code: string;
  title: string;
  category: string;
  level: string;
  format: 'آنلاین' | 'حضوری' | 'ترکیبی';
  hours: number;
  lessons: number;
  price: number;
  oldPrice?: number;
  rating: string;
  students: number;
  instructor: string;
  instructorRole: string;
  tag?: string;
  image?: string;
  coverTone: 'espresso' | 'oat' | 'rose' | 'sage' | 'slate' | 'amber';
  nextCohort: string;
  summary: string;
  syllabus: string[];
}

export interface EditorialArticle {
  id: string;
  category: string;
  title: string;
  readTime: string;
  date: string;
  excerpt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  streetAddress: string;
  postalCode: string;
  note?: string;
  isDefault?: boolean;
}

export interface ShippingMethod {
  id: string;
  code: 'tehran_express' | 'pishtaz' | 'tipax' | 'pickup';
  title: string;
  description: string;
  etaLabel: string;
  baseFee: number;
  freeOver?: number;
  requiresDateSlot: boolean;
  availableTimeSlots: string[];
}

export interface PaymentMethod {
  id: string;
  code: 'shaparak' | 'card_to_card' | 'cod';
  title: string;
  description: string;
  badge?: string;
  bankDetails?: {
    bankName: string;
    cardNumber: string;
    iban: string;
    accountHolder: string;
  };
}

export interface CouponDefinition {
  code: string;
  title: string;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
  expiresAt?: string;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  freeShipping: boolean;
  message: string;
}

export interface PricingBreakdown {
  subtotal: number;
  productSavings: number;
  couponDiscount: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
  currency: CurrencyCode;
  appliedCoupon?: string;
}

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'AWAITING_VERIFICATION'
  | 'PAID'
  | 'PREPARING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'RETURNED';

export interface OrderItem {
  productId: string;
  name: string;
  category: string;
  variant?: string;
  unitPrice: number;
  oldPrice?: number;
  quantity: number;
  lineTotal: number;
  image?: string;
}

export interface OrderTimelineEvent {
  id: string;
  status: OrderStatus;
  title: string;
  description: string;
  occurredAt: string; // ISO-8601 timestamp
}

export interface PaymentReceipt {
  methodCode: PaymentMethod['code'];
  methodTitle: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'AWAITING_VERIFICATION';
  referenceCode?: string;
  bankTrackingCode?: string;
  paidAt?: string;
  amount: number;
}

export interface ReturnRequest {
  id: string;
  orderCode: string;
  reason: string;
  description: string;
  status: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'REFUNDED';
  createdAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  status: OrderStatus;
  createdAt: string; // ISO-8601 timestamp
  updatedAt: string;
  items: OrderItem[];
  address: SavedAddress;
  shipping: {
    methodId: string;
    methodCode: ShippingMethod['code'];
    methodTitle: string;
    fee: number;
    requestedDate?: string; // YYYY-MM-DD (exact Gregorian ISO date, displayed in Jalali)
    timeSlot?: string;
    trackingNumber?: string;
    carrierName?: string;
  };
  payment: PaymentReceipt;
  pricing: PricingBreakdown;
  note?: string;
  timeline: OrderTimelineEvent[];
  returnRequest?: ReturnRequest;
}

export interface CheckoutSubmission {
  requestId: string;
  items: OrderItem[];
  address: SavedAddress;
  shippingMethodId: string;
  requestedDeliveryDate?: string; // YYYY-MM-DD
  timeSlot?: string;
  paymentMethodId: string;
  couponCode?: string;
  note?: string;
}

export interface PaymentVerificationInput {
  orderCode: string;
  outcome: 'PAID' | 'FAILED' | 'AWAITING_VERIFICATION';
  bankTrackingCode?: string;
}

export interface PaymentInitiation {
  orderCode: string;
  authority: string;
  paymentUrl: string;
  amount: number;
  currency: CurrencyCode;
  simulated: boolean;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger' }
> = {
  PENDING_PAYMENT: { label: 'در انتظار پرداخت', tone: 'warning' },
  AWAITING_VERIFICATION: { label: 'در انتظار تأیید فیش', tone: 'warning' },
  PAID: { label: 'پرداخت‌شده', tone: 'info' },
  PREPARING: { label: 'در حال آماده‌سازی', tone: 'info' },
  SHIPPED: { label: 'تحویل به پیک / پست', tone: 'info' },
  DELIVERED: { label: 'تحویل‌شده', tone: 'success' },
  CANCELLED: { label: 'لغوشده', tone: 'danger' },
  RETURN_REQUESTED: { label: 'درخواست مرجوعی', tone: 'warning' },
  RETURNED: { label: 'مرجوع‌شده', tone: 'neutral' }
};
