import { Injectable, computed, signal } from '@angular/core';

export type SocialPlatformId =
  | 'instagram'
  | 'telegram'
  | 'whatsapp'
  | 'linkedin'
  | 'youtube'
  | 'aparat';

export interface SiteSocialLink {
  id: SocialPlatformId;
  label: string;
  handle: string;
  url: string;
  enabled: boolean;
}

export interface SiteNavLink {
  id: string;
  label: string;
  mobileLabel?: string;
  /** Route segment relative to `/site/:slug`, e.g. `shop`, `courses`, `orders`, or empty string for home. */
  sitePath?: string;
  /** Fragment anchor on `/site/:slug`, e.g. `story` or `contact`. */
  fragment?: string;
  /** Absolute internal app route, e.g. `/account`, `/admin`, `/settings/themes`. */
  appRoute?: string;
  /** External URL opened in a new tab. */
  externalUrl?: string;
  matchActive?: 'home' | 'courses' | 'shop' | 'page';
}

export interface SiteFooterColumn {
  id: string;
  heading: string;
  links: SiteNavLink[];
}

export interface SiteBrandConfig {
  /** Primary business/brand display name shown in header, footer, and titles. */
  name: string;
  /** Single letter or monogram shown when `logoUrl` is empty. */
  shortMark: string;
  /** Default site slug used when no `:slug` route parameter is present. */
  slug: string;
  /** Optional logo image path/URL. Leave empty to render the typographic monogram. */
  logoUrl: string;
  tagline: string;
  description: string;
  copyrightYear: string;
  copyrightNotice: string;
  footerMeta: string;
}

export interface SiteContactConfig {
  phone: string;
  phoneHref: string;
  mobile: string;
  mobileHref: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  workingHours: string;
  supportNote: string;
  mapUrl?: string;
}

export interface SiteNewsletterConfig {
  enabled: boolean;
  heading: string;
  description: string;
  placeholder: string;
  buttonLabel: string;
  successMessage: string;
  toastMessage: string;
}

export interface SiteHeaderConfig {
  navItems: SiteNavLink[];
  cartLabel: string;
  accountLabelGuest: string;
  accountLabelAuth: string;
  mobileAccountLabelGuest: string;
  searchPlaceholder: string;
  searchCaption: string;
  shopSearchLabel: string;
  coursesSearchLabel: string;
}

export interface SiteFooterConfig {
  columns: SiteFooterColumn[];
  contactHeading: string;
  socialHeading: string;
  newsletter: SiteNewsletterConfig;
}

export interface SitePolicyConfig {
  termsLabel: string;
}

export interface SiteConfig {
  brand: SiteBrandConfig;
  contact: SiteContactConfig;
  socialLinks: SiteSocialLink[];
  header: SiteHeaderConfig;
  footer: SiteFooterConfig;
  policies: SitePolicyConfig;
}

/**
 * =========================================================================
 * Single Source of Truth for Brand, Header, Footer, Contact & Social Data
 * =========================================================================
 * To adapt this storefront/platform for another business, edit ONLY this file
 * (or override it at runtime via `SiteConfigService.patchConfig(...)` from a
 * backend `/public/:slug` response).
 */
export const SITE_CONFIG: SiteConfig = {
  brand: {
    name: 'فندق',
    shortMark: 'ف',
    slug: 'fandoq',
    logoUrl: '',
    tagline: 'آکادمی و فروشگاه تخصصی شیرینی‌پزی و نان',
    description:
      'آکادمی تخصصی آموزش شیرینی‌پزی، نان‌های تخمیری و فروشگاه منتخب مواد اولیه و ابزارهای کارگاهی.',
    copyrightYear: '۱۴۰۵',
    copyrightNotice: 'تمامی حقوق محفوظ است.',
    footerMeta: 'تهران · ارسال سراسری · پشتیبانی کارگاهی'
  },

  contact: {
    phone: '۰۲۱-۲۲۳۴۵۶۷۸',
    phoneHref: 'tel:+982122345678',
    mobile: '۰۹۱۲-۳۴۵-۶۷۸۹',
    mobileHref: 'tel:+989123456789',
    email: 'hello@fandogh.ir',
    address: 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه گلستان، پلاک ۱۸',
    city: 'تهران',
    postalCode: '1511834512',
    workingHours: 'همه‌روزه ۹ تا ۱۸',
    supportNote:
      'تیم مشاوره کارگاه و فروشگاه همه‌روزه از ساعت ۹ تا ۱۸ آماده راهنمایی برای انتخاب ابزار، آرد مناسب یا مسیر آموزشی است.',
    mapUrl: 'https://maps.google.com/?q=35.7365,51.4112'
  },

  socialLinks: [
    {
      id: 'instagram',
      label: 'اینستاگرام',
      handle: '@fandogh.academy',
      url: 'https://instagram.com/fandogh.academy',
      enabled: true
    },
    {
      id: 'telegram',
      label: 'تلگرام',
      handle: '@fandogh_channel',
      url: 'https://t.me/fandogh_channel',
      enabled: true
    },
    {
      id: 'whatsapp',
      label: 'واتساپ',
      handle: 'پشتیبانی مستقیم',
      url: 'https://wa.me/989123456789',
      enabled: true
    },
    {
      id: 'aparat',
      label: 'آپارات',
      handle: 'آکادمی فندق',
      url: 'https://www.aparat.com/fandogh',
      enabled: true
    },
    {
      id: 'youtube',
      label: 'یوتیوب',
      handle: '@fandoghacademy',
      url: 'https://youtube.com/@fandoghacademy',
      enabled: false
    },
    {
      id: 'linkedin',
      label: 'لینکدین',
      handle: 'fandogh-academy',
      url: 'https://linkedin.com/company/fandogh-academy',
      enabled: false
    }
  ],

  header: {
    navItems: [
      { id: 'home', label: 'خانه', sitePath: '', matchActive: 'home' },
      {
        id: 'courses',
        label: 'آکادمی',
        mobileLabel: 'آکادمی و دوره‌ها',
        sitePath: 'courses',
        matchActive: 'courses'
      },
      {
        id: 'shop',
        label: 'فروشگاه',
        mobileLabel: 'فروشگاه مواد و ابزار',
        sitePath: 'shop',
        matchActive: 'shop'
      },
      {
        id: 'story',
        label: 'داستان ما',
        mobileLabel: 'داستان ما',
        fragment: 'story'
      },
      {
        id: 'contact',
        label: 'تماس',
        mobileLabel: 'تماس و ارتباط',
        fragment: 'contact'
      }
    ],
    cartLabel: 'سبد',
    accountLabelGuest: 'ورود به حساب',
    accountLabelAuth: 'حساب کاربری',
    mobileAccountLabelGuest: 'ورود به حساب کاربری',
    searchPlaceholder: 'نام دوره، شکلات، آرد، ابزار یا دستور…',
    searchCaption: 'جست‌وجوی مستقیم در',
    shopSearchLabel: 'جست‌وجو در فروشگاه',
    coursesSearchLabel: 'جست‌وجو در آکادمی'
  },

  footer: {
    columns: [
      {
        id: 'academy-shop',
        heading: 'آکادمی و فروشگاه',
        links: [
          { id: 'courses', label: 'دوره‌های آموزشی', sitePath: 'courses' },
          { id: 'shop', label: 'مواد اولیه و ابزار', sitePath: 'shop' },
          { id: 'orders', label: 'پیگیری سفارش‌ها', sitePath: 'orders' },
          { id: 'story', label: 'داستان و فلسفه ما', fragment: 'story' },
          { id: 'journal', label: 'یادداشت‌های آموزشی', fragment: 'journal' }
        ]
      },
      {
        id: 'account-admin',
        heading: 'حساب و مدیریت',
        links: [
          { id: 'account', label: 'حساب کاربری هنرجو', appRoute: '/account' },
          { id: 'admin', label: 'ورود به داشبورد مدیریت', appRoute: '/admin' },
          { id: 'themes', label: 'تنظیمات ظاهر و تم‌ها', appRoute: '/settings/themes' },
          { id: 'modules', label: 'ماژول‌های کسب‌وکار', appRoute: '/settings/modules' },
          { id: 'contact', label: 'پشتیبانی و ارتباط', fragment: 'contact' }
        ]
      }
    ],
    contactHeading: 'اطلاعات تماس',
    socialHeading: 'ما را دنبال کنید',
    newsletter: {
      enabled: true,
      heading: 'خبرنامه فصل',
      description: 'رسپی‌های فصلی، معرفی مواد اولیه تازه و زمان ثبت‌نام کارگاه‌ها.',
      placeholder: 'name@example.com',
      buttonLabel: 'عضویت',
      successMessage: 'نشانی ایمیل شما ثبت شد.',
      toastMessage: 'عضویت شما در خبرنامه فصلی ثبت شد.'
    }
  },

  policies: {
    termsLabel: 'شرایط خرید، ارسال و سیاست ۷ روزه مرجوعی را مطالعه کرده و می‌پذیرم.'
  }
};

/**
 * Helper to resolve a `SiteNavLink` into an Angular `routerLink` array.
 */
export function resolveNavRouterLink(slug: string, link: SiteNavLink): string[] | null {
  if (link.externalUrl) return null;
  if (link.appRoute) return [link.appRoute];
  const base = ['/site', slug || SITE_CONFIG.brand.slug];
  if (link.sitePath) return [...base, link.sitePath];
  return base;
}

@Injectable({ providedIn: 'root' })
export class SiteConfigService {
  readonly config = signal<SiteConfig>(SITE_CONFIG);

  /** Tenant feature switches reported by `GET /public/{slug}` (`modules` map). Empty means "not loaded yet" (fail-open). */
  readonly modules = signal<Record<string, boolean>>({});
  readonly modulesLoaded = computed(() => Object.keys(this.modules()).length > 0);

  readonly brand = computed(() => this.config().brand);
  readonly contact = computed(() => this.config().contact);
  readonly header = computed(() => this.config().header);
  readonly footer = computed(() => this.config().footer);
  readonly policies = computed(() => this.config().policies);

  readonly activeSocials = computed(() =>
    this.config().socialLinks.filter(item => item.enabled && Boolean(item.url.trim()))
  );

  setModules(modules: Record<string, boolean> | undefined | null): void {
    this.modules.set({ ...(modules ?? {}) });
  }

  /** A missing key (or an unloaded module map) is treated as enabled to keep local/legacy mode working. */
  isModuleEnabled(key: string | undefined | null): boolean {
    if (!key) return true;
    return this.modules()[key] !== false;
  }

  /**
   * Hydrates white-label brand and feature switches from the backend `GET /public/{slug}` payload.
   */
  applyPublicSite(site: Record<string, unknown> | null | undefined): void {
    if (!site) return;
    const rawModules = site['modules'];
    if (rawModules && typeof rawModules === 'object' && !Array.isArray(rawModules)) {
      this.setModules(rawModules as Record<string, boolean>);
    }
    const displayName = String(site['displayName'] ?? '').trim();
    const publicSlug = String(site['publicSlug'] ?? '').trim();
    const current = this.config().brand;
    if (displayName || publicSlug) {
      this.patchConfig({
        brand: {
          ...current,
          ...(displayName ? { name: displayName, shortMark: displayName.slice(0, 1) } : {}),
          ...(publicSlug ? { slug: publicSlug } : {})
        }
      });
    }
  }

  /**
   * Allows runtime hydration from backend tenant settings (e.g. `/public/:slug`)
   * without duplicating markup across components.
   */
  patchConfig(partial: Partial<SiteConfig>): void {
    this.config.update(current => ({
      ...current,
      ...partial,
      brand: { ...current.brand, ...(partial.brand ?? {}) },
      contact: { ...current.contact, ...(partial.contact ?? {}) },
      header: { ...current.header, ...(partial.header ?? {}) },
      footer: {
        ...current.footer,
        ...(partial.footer ?? {}),
        newsletter: {
          ...current.footer.newsletter,
          ...(partial.footer?.newsletter ?? {})
        }
      },
      policies: { ...current.policies, ...(partial.policies ?? {}) }
    }));
  }

  routerLinkFor(slug: string, link: SiteNavLink): string[] | null {
    return resolveNavRouterLink(slug, link);
  }
}
