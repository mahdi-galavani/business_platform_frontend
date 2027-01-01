import { formatJalaliValue } from '../date/jalali';

export const labels: Record<string, string> = {
  plan:'روش ثبت‌نام', receipt:'کد پیگیری', salePrice:'قیمت با تخفیف', phone:'تلفن', username:'کاربر',
  category: 'دسته‌بندی', format: 'شیوه برگزاری', teacher: 'مدرس', term: 'ترم', visibility: 'وضعیت سایت',
  id: 'شناسه', name: 'نام', title: 'عنوان', sku: 'کد کالا', unit: 'واحد', price: 'قیمت',
  currency: 'ارز', active: 'فعال', status: 'وضعیت', createdAt: 'زمان ایجاد', updatedAt: 'آخرین تغییر',
  displayName: 'نام نمایشی', partyType: 'نوع طرف', lifecycle: 'مرحله', level: 'سطح', tuition: 'شهریه',
  student: 'هنرجو', instructor: 'مدرس', startsOn: 'شروع', endsOn: 'پایان', courseId: 'شناسه دوره',
  termId: 'شناسه ترم', instructorId: 'شناسه مدرس', capacity: 'ظرفیت', paymentTerms: 'شرایط پرداخت',
  supplierName: 'تأمین‌کننده', supplierId: 'شناسه تأمین‌کننده', reason: 'دلیل', total: 'مبلغ کل',
  warehouseId: 'انبار', locationId: 'محل', productId: 'کالا', onHand: 'موجود', reserved: 'رزرو',
  minimumQuantity: 'حداقل', quantityDelta: 'تغییر تعداد', type: 'نوع', occurredAt: 'زمان',
  partyLabel: 'طرف حساب', direction: 'جهت', amount: 'مبلغ', allocatedAmount: 'تخصیص‌یافته',
  dueDate: 'سررسید', date: 'تاریخ', method: 'روش', paymentId: 'پرداخت', obligationId: 'تعهد',
  startsAt: 'شروع', endsAt: 'پایان', studentId: 'هنرجو', dueAt: 'موعد', note: 'یادداشت',
  activityType: 'نوع تعامل', subject: 'موضوع', slug: 'نشانی', position: 'ترتیب', published: 'منتشر شده',
  availableAt: 'زمان دسترسی', maxScore: 'نمره کل', passScore: 'نمره قبولی', channel: 'کانال',
  templateKey: 'قالب', key: 'کلید', revision: 'نسخه', audience: 'مخاطب', body: 'متن',
  attempts: 'تلاش‌ها', providerKey: 'ارائه‌دهنده', count: 'تعداد', outstanding: 'مانده',
  bucket: 'بازه', productName: 'نام کالا', quantity: 'تعداد', lineTotal: 'مبلغ ردیف',
  eventType: 'رویداد', due: 'سررسید', studentName: 'هنرجو', courseTitle: 'دوره', issuedAt: 'صدور'
};
export function label(key: string): string { return labels[key] ?? key; }
export function display(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
  if (typeof value === 'number') return value.toLocaleString('fa-IR');
  if (typeof value === 'string' && (/^\d{4}-\d\d-\d\d$/.test(value.trim()) || /^\d{4}-\d\d-\d\dT/.test(value.trim()))) {
    return formatJalaliValue(value);
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}
