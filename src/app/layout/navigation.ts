export type NavItem = {
    key: string;
    label: string;
    icon: string;
    description?: string;
    permission?: string;
    permissions?: string[];
    modules?: string[];
};

export type NavGroup = { label: string; items: NavItem[] };

export const groups: NavGroup[] = [
    {
        label: 'میزکار', items: [
            {key: '', label: 'داشبورد', icon: 'home', description: 'نمای کلی وضعیت کسب‌وکار و میان‌برها'}
        ]
    },
    {
        label: 'عملیات کسب‌وکار', items: [
            {
                key: 'commerce', label: 'فروش و فروشگاه', icon: 'bag',
                description: 'کالاهای سایت، ارسال، پرداخت و سفارش‌های فروش',
                modules: ['commerce'],
                permissions: ['commerce.read', 'commerce.manage']
            },
            {
                key: 'inventory', label: 'انبار و کالا', icon: 'box',
                description: 'کالاهای داخلی، انبارها، موجودی و گردش انبار',
                modules: ['inventory'],
                permissions: ['inventory.read', 'inventory.manage']
            },
            {
                key: 'purchasing', label: 'خرید و تأمین', icon: 'cart',
                description: 'تأمین‌کنندگان، درخواست خرید و رسیدها',
                modules: ['purchasing'], permissions: ['purchasing.read', 'purchasing.manage']
            },
            {
                key: 'finance', label: 'امور مالی', icon: 'wallet',
                description: 'تعهدات و دریافت و پرداخت',
                modules: ['finance'], permissions: ['finance.read', 'finance.manage']
            },
            {
                key: 'crm', label: 'مدیریت ارتباطات', icon: 'users',
                description: 'پرونده‌ها و پیگیری‌ها',
                modules: ['crm'], permissions: ['crm.read', 'crm.manage']
            }
        ]
    },
    {
        label: 'آموزش و محتوا', items: [
            {
                key: 'academy', label: 'آکادمی', icon: 'book',
                description: 'دوره‌ها و ثبت‌نام‌ها',
                modules: ['academy'], permissions: ['academy.read', 'academy.manage']
            },
            {
                key: 'learning', label: 'یادگیری و ارزیابی', icon: 'layers',
                description: 'درس‌ها، آزمون‌ها و گواهی‌ها',
                modules: ['lms'], permissions: ['lms.read', 'lms.manage']
            },
            {
                key: 'cms', label: 'مدیریت محتوا', icon: 'file',
                description: 'صفحات وب‌سایت عمومی',
                modules: ['cms'], permissions: ['cms.page.read', 'cms.page.manage']
            }
        ]
    },
    {
        label: 'ابزارها', items: [
            {
                key: 'notifications', label: 'اعلان‌ها', icon: 'bell',
                description: 'پیام‌ها، کانال‌ها و تلاش‌های ارسال',
                modules: ['notifications'], permissions: ['notifications.read', 'notifications.manage']
            },
            {
                key: 'reports', label: 'گزارش‌ها', icon: 'chart',
                description: 'شاخص‌های عملیاتی و گزارش‌های دوره‌ای',
                modules: ['reporting'], permissions: ['reporting.read']
            },
            {
                key: 'imports', label: 'ورود داده', icon: 'upload',
                description: 'ورود مرحله‌ای داده‌های کسب‌وکار',
                modules: ['data-import'], permissions: ['data-import.read', 'data-import.manage']
            },
            {
                key: 'users', label: 'مدیریت کاربران', icon: 'shield',
                description: 'کاربران، نقش‌ها و دسترسی‌ها',
                permission: 'tenant.access.manage', modules: ['tenant']
            },
            {
                key: 'access', label: 'نقش‌ها و دسترسی‌ها', icon: 'lock',
                description: 'مشاهده و تخصیص نقش‌ها و مجوزها',
                permission: 'tenant.access.manage', modules: ['tenant']
            },
            {
                key: 'settings', label: 'مشخصات سازمان', icon: 'briefcase',
                description: 'مشخصات سازمان، ماژول‌ها و ظاهر',
                permissions: ['tenant.profile.read', 'tenant.profile.update', 'tenant.module.read', 'tenant.module.manage'],
                modules: ['tenant']
            }
        ]
    }
];

export function itemFor(key: string): NavItem | undefined {
    return groups.flatMap(group => group.items).find(item => item.key === key);
}

/** A menu item is visible when the user has a matching permission and (if scoped) an enabled module. */
export function canSeeItem(item: NavItem, permissions: string[], modules: string[]): boolean {
    if (item.permission && !permissions.includes(item.permission)) return false;
    if (item.permissions && !item.permissions.some(permission => permissions.includes(permission))) return false;
    if (item.modules && !item.modules.some(module => modules.includes(module))) return false;
    return true;
}

/** Menu groups filtered by the same permission/module contract returned by `GET /api/v1/auth/me`. */
export function visibleGroups(permissions: string[], modules: string[]): NavGroup[] {
    return groups
        .map(group => ({
            label: group.label,
            items: group.items.filter(item => canSeeItem(item, permissions, modules))
        }))
        .filter(group => group.items.length > 0);
}

export function linkFor(key: string): string {
    return key === '' ? '/admin'
        : key === 'imports' ? '/imports'
            : key === 'users' ? '/users'
                : key === 'access' ? '/access'
                    : key === 'settings' ? '/settings'
                        : '/workspace/' + key;
}

/** Canonical backend module keys used by navigation; tests compare this list with the backend registry. */
export const NAV_MODULE_KEYS = ['tenant', 'commerce', 'inventory', 'purchasing', 'finance', 'crm', 'academy', 'lms', 'cms', 'notifications', 'reporting', 'data-import'];
