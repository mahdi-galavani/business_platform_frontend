export type NavItem = { key: string; label: string; icon: string; permission?: string };
export const groups: { label: string; items: NavItem[] }[] = [
    {
        label: 'میزکار', items: [
            {key: '', label: 'داشبورد', icon: 'home'}
        ]
    },
    {
        label: 'عملیات کسب‌وکار', items: [
            {key: 'commerce', label: 'فروش و انبار', icon: 'box'},
            {key: 'purchasing', label: 'خرید و تأمین', icon: 'cart'},
            {key: 'finance', label: 'امور مالی', icon: 'wallet'},
            {key: 'crm', label: 'مدیریت ارتباطات', icon: 'users'}
        ]
    },
    {
        label: 'آموزش و محتوا', items: [
            {key: 'academy', label: 'آکادمی', icon: 'book'},
            {key: 'learning', label: 'یادگیری و ارزیابی', icon: 'layers'},
            {key: 'cms', label: 'مدیریت محتوا', icon: 'file'}
        ]
    },
    {
        label: 'ابزارها', items: [
            {key: 'notifications', label: 'اعلان‌ها', icon: 'bell'},
            {key: 'reports', label: 'گزارش‌ها', icon: 'chart'},
            {key: 'imports', label: 'ورود داده', icon: 'upload'},
            {key: 'users', label: 'مدیریت کاربران', icon: 'shield', permission: 'tenant.access.manage'},
            {key: 'settings', label: 'مشخصات سازمان', icon: 'briefcase'}
        ]
    }
];

export function linkFor(key: string): string {
    return key === '' ? '/admin'
        : key === 'imports' ? '/imports'
            : key === 'users' ? '/users'
                : key === 'settings' ? '/settings'
                    : '/workspace/' + key;
}
