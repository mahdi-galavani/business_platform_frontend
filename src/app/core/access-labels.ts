export const MODULE_LABELS: Record<string, string> = {
  academy: 'آکادمی و دوره‌ها',
  commerce: 'فروشگاه و فروش',
  inventory: 'انبار',
  cms: 'مدیریت محتوا',
  crm: 'ارتباط با مشتری',
  finance: 'امور مالی',
  lms: 'یادگیری و ارزیابی',
  purchasing: 'خرید و تأمین',
  notifications: 'اعلان‌ها',
  reporting: 'گزارش‌ها',
  'data-import': 'ورود داده',
  documents: 'اسناد',
  partner: 'شرکا',
  identity: 'هویت و دسترسی',
  tenant: 'سازمان',
  settings: 'تنظیمات',
  audit: 'ممیزی',
  'agent-discovery': 'کشف عامل هوشمند'
};

export const PERMISSION_LABELS: Record<string, string> = {
  'tenant.profile.read': 'مشاهده مشخصات سازمان',
  'tenant.profile.update': 'ویرایش مشخصات سازمان',
  'tenant.module.read': 'مشاهده ماژول‌های سازمان',
  'tenant.module.manage': 'فعال/غیرفعال کردن ماژول‌ها',
  'tenant.access.manage': 'مدیریت کاربران، نقش‌ها و دسترسی‌ها',
  'settings.read': 'مشاهده تنظیمات',
  'identity.profile.read': 'مشاهده پروفایل کاربری',
  'identity.profile.update': 'ویرایش پروفایل کاربری',
  'commerce.read': 'مشاهده فروش و کالا',
  'commerce.manage': 'مدیریت فروش و کالا',
  'inventory.read': 'مشاهده انبار',
  'inventory.manage': 'مدیریت انبار',
  'purchasing.read': 'مشاهده خرید و تأمین',
  'purchasing.manage': 'مدیریت خرید و تأمین',
  'finance.read': 'مشاهده امور مالی',
  'finance.manage': 'مدیریت امور مالی',
  'academy.read': 'مشاهده آکادمی',
  'academy.manage': 'مدیریت آکادمی',
  'lms.read': 'مشاهده یادگیری و ارزیابی',
  'lms.manage': 'مدیریت یادگیری و ارزیابی',
  'crm.read': 'مشاهده ارتباط با مشتری',
  'crm.manage': 'مدیریت ارتباط با مشتری',
  'cms.page.read': 'مشاهده صفحات وب‌سایت',
  'cms.page.manage': 'مدیریت و انتشار صفحات',
  'notifications.read': 'مشاهده اعلان‌ها',
  'notifications.manage': 'مدیریت اعلان‌ها',
  'data-import.read': 'مشاهده ورود داده',
  'data-import.manage': 'ثبت و اجرای ورود داده',
  'reporting.read': 'مشاهده گزارش‌ها'
};

export const ROLE_LABELS: Record<string, string> = {
  tenant_admin: 'مدیر سازمان',
  customer: 'مشتری'
};

export function moduleLabel(key: unknown): string {
  const value = String(key ?? '');
  return MODULE_LABELS[value] ?? value;
}

export function permissionLabel(key: unknown): string {
  const value = String(key ?? '');
  return PERMISSION_LABELS[value] ?? value;
}

export function roleLabel(key: unknown): string {
  const value = String(key ?? '');
  return ROLE_LABELS[value] ?? value;
}
