export type NavItem = {
    key: string;
    label: string;
    icon: string;
    permission?: string;
    permissions?: string[];
    modules?: string[];
};

export const groups: { label: string; items: NavItem[] }[] = [
    {
        label: 'میزکار', items: [
            {key: '', label: 'داشبورد', icon: 'home'}
        ]
    },
    {
        label: 'عملیات کسب‌وکار', items: [
            {
                key: 'commerce', label: 'فروش و انبار', icon: 'box',
                modules: ['commerce', 'inventory'],
                permissions: ['commerce.read', 'commerce.manage', 'inventory.read', 'inventory.manage']
            },
            {
                key: 'purchasing', label: 'خرید و تأمین', icon: 'cart',
                modules: ['purchasing'], permissions: ['purchasing.read', 'purchasing.manage']
            },
            {
                key: 'finance', label: 'امور مالی', icon: 'wallet',
                modules: ['finance'], permissions: ['finance.read', 'finance.manage']
            },
            {
                key: 'crm', label: 'مدیریت ارتباطات', icon: 'users',
                modules: ['crm'], permissions: ['crm.read', 'crm.manage']
            }
        ]
    },
    {
        label: 'آموزش و محتوا', items: [
            {
                key: 'academy', label: 'آکادمی', icon: 'book',
                modules: ['academy'], permissions: ['academy.read', 'academy.manage']
            },
            {
                key: 'learning', label: 'یادگیری و ارزیابی', icon: 'layers',
                modules: ['lms'], permissions: ['lms.read', 'lms.manage']
            },
            {
                key: 'cms', label: 'مدیریت محتوا', icon: 'file',
                modules: ['cms'], permissions: ['cms.page.read', 'cms.page.manage']
            }
        ]
    },
    {
        label: 'ابزارها', items: [
            {
                key: 'notifications', label: 'اعلان‌ها', icon: 'bell',
                modules: ['notifications'], permissions: ['notifications.read', 'notifications.manage']
            },
            {
                key: 'reports', label: 'گزارش‌ها', icon: 'chart',
                modules: ['reporting'], permissions: ['reporting.read']
            },
            {
                key: 'imports', label: 'ورود داده', icon: 'upload',
                modules: ['data-import'], permissions: ['data-import.read', 'data-import.manage']
            },
            {key: 'users', label: 'مدیریت کاربران', icon: 'shield', permission: 'tenant.access.manage'},
            {key: 'access', label: 'نقش‌ها و دسترسی‌ها', icon: 'lock', permission: 'tenant.access.manage'},
            {
                key: 'settings', label: 'مشخصات سازمان', icon: 'briefcase',
                permissions: ['tenant.profile.read', 'tenant.profile.update', 'tenant.module.read', 'tenant.module.manage']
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

export function linkFor(key: string): string {
    return key === '' ? '/admin'
        : key === 'imports' ? '/imports'
            : key === 'users' ? '/users'
                : key === 'access' ? '/access'
                    : key === 'settings' ? '/settings'
                        : '/workspace/' + key;
}
