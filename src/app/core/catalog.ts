export type Field = {
    key: string;
    label: string;
    type: 'text' | 'number' | 'bool' | 'date' | 'time' | 'long' | 'json' | 'choice';
    value?: unknown;
    options?: string[];
    path?: boolean;
    optional?: boolean;
    generated?: boolean
};
export type Action = {
    label: string;
    method: 'POST' | 'PUT' | 'DELETE';
    path: string;
    fields: Field[];
    row?: boolean;
    edit?: boolean;
    confirm?: boolean;
    array?: boolean
};
export type Resource = { label: string; path: string; parent?: string; columns: string[]; actions?: Action[] };
export type Section = { title: string; description: string; icon: string; resources: Resource[] };

export const relatedPaths: Record<string, string[]> = {
    '/shop/orders': ['/shop/orders/{parent}/lines', '/shop/orders/{parent}/events'],
    '/purchasing/requests': ['/purchasing/request-lines/{parent}'],
    '/purchasing/orders': ['/purchasing/order-lines/{parent}', '/purchasing/receipts/{parent}', '/purchasing/invoices/{parent}'],
    '/purchasing/receipts/{parent}': ['/purchasing/receipt-lines/{parent}', '/purchasing/returns/{parent}'],
    '/purchasing/invoices/{parent}': ['/purchasing/invoice-lines/{parent}'],
    '/finance/obligations': ['/finance/installments/{parent}', '/finance/allocations/{parent}'],
    '/academy/classes': ['/academy/enrollments/{parent}', '/academy/sessions/{parent}', '/academy/waitlist/{parent}', '/academy/attendance/{parent}'],
    '/crm/profiles': ['/crm/activities/{parent}', '/crm/followups/{parent}', '/crm/tickets/{parent}',
        '/crm/consents/{parent}', '/crm/profile-segments/{parent}', '/crm/lifecycle-history/{parent}'],
    '/notifications/messages': ['/notifications/attempts/{parent}'],
    '/lms/lessons/{parent}': ['/lms/media/{parent}'],
    '/lms/assessment/submissions/{parent}': ['/lms/assessment/grades/{parent}']
};
export const crossLinks: Record<string, { label: string; section: string; path: string }[]> = {
    '/academy/courses': [
        {label: 'فصل‌های دوره', section: 'learning', path: '/lms/chapters/{parent}'},
        {label: 'تکلیف‌های دوره', section: 'learning', path: '/lms/assessment/assignments/{parent}'},
        {label: 'قواعد گواهی', section: 'learning', path: '/lms/assessment/rules/{parent}'}
    ],
    '/academy/enrollments/{parent}': [
        {label: 'ارسال تکلیف هنرجو', section: 'learning', path: '/lms/assessment/submissions/{parent}'},
        {label: 'گواهی هنرجو', section: 'learning', path: '/lms/assessment/certificates/{parent}'}
    ]
};

const f = (key: string, label: string, type: Field['type'] = 'text', value?: unknown): Field => ({
    key,
    label,
    type,
    value
});
const opt = (field: Field): Field => ({...field, optional: true});
const p = (key: string, label: string): Field => ({...f(key, label), path: true});
const choice = (key: string, label: string, options: string[]): Field => ({
    ...f(key, label, 'choice', options[0]),
    options
});
const post = (label: string, path: string, fields: Field[] = [], row = false): Action => ({
    label,
    method: 'POST',
    path,
    fields,
    row
});
const edit = (path: string, fields: Field[]): Action => ({
    label: 'ویرایش',
    method: 'PUT',
    path,
    fields,
    row: true,
    edit: true
});
const action = (label: string, path: string, fields: Field[] = []): Action => ({
    ...post(label, path, fields, true),
    confirm: true
});
const resource = (label: string, path: string, columns: string, actions: Action[] = [], parent?: string): Resource =>
    ({label, path, columns: columns.split(' '), actions, parent});
const name = f('name', 'نام');
const reason = f('reason', 'دلیل', 'long');
const product = [opt(f('categoryId', 'شناسه دسته')), opt(f('parentId', 'شناسه محصول مادر')), f('sku', 'کد کالا'), f('name', 'نام کالا'),
    opt(f('variantLabel', 'عنوان تنوع')), f('unit', 'واحد'), f('price', 'قیمت', 'number', 0),
    f('discountAmount', 'تخفیف', 'number', 0), f('currency', 'ارز', 'text', 'IRR'), f('active', 'فعال', 'bool', true)];
const course = [f('title','نام دوره'), f('teacher','نام مربی'),f('description','توضیحات دوره','long'),
    f('startsOn','تاریخ شروع','date'),choice('format','نوع دوره',['حضوری','آنلاین']),
    f('price','شهریه (تومان)','number',0),opt(f('salePrice','قیمت با تخفیف (تومان)','number')),
    opt(f('deposit','پیش‌پرداخت اختیاری (تومان)','number')),f('active','فعال و منتشر در سایت','bool',true)];
const published = f('active', 'فعال', 'bool', true);
const shopProduct = [f('sku', 'کد کالا'), f('name', 'نام'), opt(f('categoryId', 'دسته‌بندی')),
    opt(f('subtitle', 'عنوان فرعی')), opt(f('description', 'توضیح', 'long')), f('price', 'قیمت اصلی (تومان)', 'number'), opt(f('salePrice','قیمت با تخفیف (تومان)','number')), published];
const removeRow = (path: string): Action => ({label:'حذف',method:'DELETE',path,fields:[],row:true,confirm:true});
const paymentFields = [choice('code', 'روش', ['cod','card_to_card']), f('title', 'عنوان'),
    opt(f('bankName', 'بانک')), opt(f('cardNumber', 'شماره کارت')), opt(f('accountHolder', 'صاحب حساب')), published];
const shipping = [f('title', 'عنوان'), f('eta', 'زمان تحویل'), f('fee', 'هزینه (تومان)', 'number', 0), published];
const supplier = [opt(f('partnerId', 'شناسه شریک')), name, opt(f('paymentTerms', 'شرایط پرداخت')), f('active', 'فعال', 'bool', true)];
const profile = [choice('partyType', 'نوع طرف', ['USER', 'STUDENT', 'SUPPLIER']), f('partyId', 'شناسه طرف'), f('displayName', 'نام نمایشی'),
    choice('lifecycle', 'مرحله', ['LEAD', 'CUSTOMER', 'OTHER'])];
const page = [f('slug', 'نشانی کوتاه'), f('title', 'عنوان'), opt(f('summary', 'خلاصه', 'long')),
    f('contentMarkdown', 'متن Markdown', 'long'), opt(f('seoTitle', 'عنوان جست‌وجو')), opt(f('seoDescription', 'توضیح جست‌وجو'))];
const req = (): Field => ({...f('requestId', 'شناسه درخواست (UUID)'), generated: true});
const stockKey = {warehouseId: '', locationId: '', productId: ''};
const lessonFields = [f('title', 'عنوان'), f('body', 'متن درس', 'long'),
    f('position', 'ترتیب', 'number', 1), opt(f('availableAt', 'زمان انتشار', 'time'))];

export const catalog: Record<string, Section> = {
    commerce: {
        title: 'فروش و انبار', description: 'کاتالوگ، موجودی و چرخه سفارش‌ها', icon: 'box', resources: [
            resource('کالاهای سایت', '/storefront/products', 'sku name category price stockCount active', [
                post('افزودن کالا', '/storefront/products', [...shopProduct, f('initialStock','موجودی اولیه','number',0)]),
                edit('/storefront/products/{id}', shopProduct),
                removeRow('/storefront/products/{id}'),
                action('تغییر موجودی', '/storefront/products/{id}/stock', [f('delta', 'تعداد افزایش یا کاهش با علامت', 'number')])
            ]),
            resource('ارسال سایت', '/storefront/shipping', 'title fee eta active', [
                post('روش ارسال', '/storefront/shipping', shipping), edit('/storefront/shipping/{id}', shipping), removeRow('/storefront/shipping/{id}')
            ]),
            resource('پرداخت سایت', '/storefront/payments', 'code title bankName cardNumber accountHolder active', [
                post('ثبت یا جایگزینی روش', '/storefront/payments', paymentFields),
                {...post('ویرایش','/storefront/payments',paymentFields,true),edit:true}, removeRow('/storefront/payments/{id}')
            ]),
            resource('سفارش‌های سایت', '/storefront/orders', 'orderCode status total bankTrackingCode recipient phone destination contents note', [
                action('تغییر وضعیت', '/storefront/orders/{id}/transition', [
                    choice('status', 'وضعیت مقصد', ['PREPARING','PAID','SHIPPED','DELIVERED','CANCELLED','RETURNED']),
                    opt(f('trackingNumber', 'کد ارسال')), opt(f('note', 'توضیح'))])
            ]),
            resource('کالاهای انبار داخلی', '/commerce/products', 'sku name unit price currency active', [post('کالای جدید', '/commerce/products', product), edit('/commerce/products/{id}', product)]),
            resource('دسته‌ها', '/commerce/categories', 'id name', [post('دسته جدید', '/commerce/categories', [name]), edit('/storefront/categories/{id}',[name]), removeRow('/storefront/categories/{id}')]),
            resource('انبارها', '/commerce/warehouses', 'id name', [post('انبار جدید', '/commerce/warehouses', [name]), action('افزودن محل', '/commerce/warehouses/{id}/locations', [name])]),
            resource('محل‌ها', '/commerce/locations', 'warehouseId id name'),
            resource('موجودی', '/commerce/balances', 'warehouseId locationId productId onHand reserved minimumQuantity', [
                {
                    label: 'حداقل موجودی',
                    method: 'PUT',
                    path: '/commerce/minimum',
                    fields: [f('key', 'کلید موجودی', 'json', {
                        warehouseId: '',
                        locationId: '',
                        productId: ''
                    }), f('quantity', 'حداقل', 'number', 0)]
                },
                post('گردش موجودی', '/commerce/movements', [req(), f('key', 'کلید موجودی', 'json', {
                    warehouseId: '',
                    locationId: '',
                    productId: ''
                }),
                    choice('type', 'نوع گردش', ['RECEIPT', 'ISSUE', 'ADJUSTMENT']), f('quantity', 'تعداد', 'number', 1), opt(f('referenceId', 'شناسه مرجع')), opt(reason)]),
                post('انتقال موجودی', '/commerce/transfers', [req(), f('from', 'مبدأ', 'json', stockKey),
                    f('to', 'مقصد', 'json', stockKey), f('quantity', 'تعداد', 'number', 1)])
            ]),
            resource('گردش انبار', '/commerce/movements', 'type productId quantityDelta reason occurredAt'),
            resource('موجودی کم', '/commerce/low-stock', 'warehouseId locationId productId onHand reserved minimumQuantity'),
            resource('سبد خرید', '/shop/cart', 'productId quantity', [
                {
                    label: 'تنظیم سبد',
                    method: 'PUT',
                    path: '/shop/cart/{productId}',
                    fields: [p('productId', 'شناسه کالا'), f('quantity', 'تعداد', 'number', 1)]
                },
                post('ثبت سفارش سبد', '/shop/checkout', [req(), f('warehouseId', 'شناسه انبار'), f('locationId', 'شناسه محل')])
            ]),
            resource('سفارش‌های فروش', '/shop/orders', 'id customerName customerPhone deliveryAddress status currency total createdAt', [
                action('تحویل سفارش', '/shop/orders/{id}/fulfill'), action('لغو سفارش', '/shop/orders/{id}/cancel'),
                action('مرجوعی', '/shop/orders/{id}/returns', [req(), f('productId', 'شناسه کالا'), f('quantity', 'تعداد', 'number', 1)])
            ]),
            resource('اقلام سفارش', '/shop/orders/{parent}/lines', 'productId sku name unit quantity lineTotal', [], 'شناسه سفارش'),
            resource('رویدادهای سفارش', '/shop/orders/{parent}/events', 'type occurredAt', [], 'شناسه سفارش')
        ]
    },
    purchasing: {
        title: 'خرید و تأمین', description: 'تأمین‌کنندگان، درخواست‌ها و سفارش‌های خرید', icon: 'cart', resources: [
            resource('تأمین‌کنندگان', '/purchasing/suppliers', 'name paymentTerms active', [post('تأمین‌کننده جدید', '/purchasing/suppliers', supplier), edit('/purchasing/suppliers/{id}', supplier)]),
            resource('درخواست‌ها', '/purchasing/requests', 'id reason status createdAt', [
                post('درخواست جدید', '/purchasing/requests', [reason, f('items', 'اقلام [{productId, quantity}]', 'json', [{
                    productId: '',
                    quantity: 1
                }])]),
                action('لغو درخواست', '/purchasing/requests/{id}/cancel')
            ]),
            resource('سفارش‌های خرید', '/purchasing/orders', 'id supplierName currency status createdAt', [
                post('سفارش جدید', '/purchasing/orders', [f('supplierId', 'شناسه تأمین‌کننده'), opt(f('requestId', 'شناسه درخواست')),
                    f('currency', 'ارز', 'text', 'IRR'), f('lines', 'اقلام [{productId, quantity, unitPrice}]', 'json', [{
                        productId: '',
                        quantity: 1,
                        unitPrice: 0
                    }])]),
                action('تأیید سفارش', '/purchasing/orders/{id}/approve'), action('لغو سفارش', '/purchasing/orders/{id}/cancel'),
                action('ثبت دریافت', '/purchasing/orders/{id}/receipts', [req(), f('warehouseId', 'شناسه انبار'), f('locationId', 'شناسه محل'),
                    f('items', 'اقلام [{productId, quantity}]', 'json', [{productId: '', quantity: 1}])]),
                action('ثبت فاکتور', '/purchasing/orders/{id}/invoices', [f('number', 'شماره'), f('date', 'تاریخ', 'date'),
                    f('extraCost', 'هزینه اضافی', 'number', 0), f('lines', 'اقلام فاکتور', 'json', [{
                        productId: '',
                        quantity: 1,
                        unitPrice: 0
                    }])])
            ]),
            resource('اقلام درخواست', '/purchasing/request-lines/{parent}', 'productId quantity', [], 'شناسه درخواست'),
            resource('اقلام سفارش خرید', '/purchasing/order-lines/{parent}', 'productId sku name quantity unitPrice receivedQuantity', [], 'شناسه سفارش'),
            resource('اقلام دریافت', '/purchasing/receipt-lines/{parent}', 'productId quantity returnedQuantity', [], 'شناسه دریافت'),
            resource('مرجوعی دریافت', '/purchasing/returns/{parent}', 'id productId quantity reason createdAt', [], 'شناسه دریافت'),
            resource('اقلام فاکتور', '/purchasing/invoice-lines/{parent}', 'productId quantity unitPrice lineTotal', [], 'شناسه فاکتور'),
            resource('دریافت‌ها', '/purchasing/receipts/{parent}', 'id orderId warehouseId locationId createdAt', [
                action('مرجوعی دریافت', '/purchasing/receipts/{id}/returns', [req(), f('productId', 'شناسه کالا'),
                    f('quantity', 'تعداد', 'number', 1), reason])
            ], 'شناسه سفارش خرید'),
            resource('فاکتورها', '/purchasing/invoices/{parent}', 'id number date currency total status', [], 'شناسه سفارش خرید')
        ]
    },
    finance: {
        title: 'امور مالی', description: 'تعهدات، پرداخت‌ها و مانده‌های مالی', icon: 'wallet', resources: [
            resource('تعهدات', '/finance/obligations', 'partyLabel direction currency amount allocatedAmount dueDate status', [
                post('تعهد پیش‌نویس', '/finance/obligations', [choice('sourceType', 'نوع منبع', ['SALE_ORDER', 'ACADEMY_ENROLLMENT', 'PURCHASE_INVOICE']),
                    f('sourceId', 'شناسه منبع'), f('partyLabel', 'عنوان طرف'), f('dueDate', 'سررسید', 'date')]),
                action('ثبت قطعی', '/finance/obligations/{id}/post', [reason]), action('ابطال پیش‌نویس', '/finance/obligations/{id}/void', [reason]),
                {
                    label: 'تنظیم اقساط',
                    method: 'PUT',
                    path: '/finance/obligations/{id}/installments',
                    row: true,
                    array: true,
                    fields: [f('items', 'اقساط [{dueDate, amount}]', 'json', [{dueDate: '', amount: 0}])]
                }
            ]),
            resource('دریافت و پرداخت', '/finance/payments', 'direction partyType currency amount date status', [
                post('ثبت پرداخت', '/finance/payments', [req(), choice('partyType', 'نوع طرف', ['USER', 'STUDENT', 'SUPPLIER']),
                    f('partyId', 'شناسه طرف'), choice('direction', 'جهت پرداخت', ['IN', 'OUT']), choice('method', 'روش', ['CASH', 'BANK_TRANSFER', 'OTHER']),
                    f('currency', 'ارز', 'text', 'IRR'), f('amount', 'مبلغ', 'number'), f('date', 'تاریخ', 'date'), opt(f('reference', 'مرجع'))]),
                action('برگشت ثبت', '/finance/payments/{id}/reverse', [reason])
            ]),
            resource('تخصیص‌ها', '/finance/allocations/{parent}', 'id paymentId obligationId amount createdAt', [
                post('تخصیص', '/finance/allocations', [req(), f('paymentId', 'شناسه پرداخت'), f('obligationId', 'شناسه تعهد'),
                    f('amount', 'مبلغ', 'number'), opt(f('installmentId', 'شناسه قسط'))]),
                action('برگشت تخصیص', '/finance/allocations/{id}/reverse', [reason])
            ], 'شناسه تعهد'),
            resource('اقساط', '/finance/installments/{parent}', 'id sequence dueDate amount allocatedAmount', [], 'شناسه تعهد'),
            resource('تاریخچه اقساط', '/finance/installment-history/{parent}', 'revision sequence dueDate amount createdAt', [], 'شناسه تعهد'),
            resource('رویدادهای مالی', '/finance/events/{parent}', 'type reason occurredAt', [], 'شناسه منبع'),
            resource('گزارش سنی', '/finance/aging', 'partyType partyId direction currency bucket outstanding')
        ]
    },
    academy: {
        title:'آکادمی', description:'دوره‌های فعال مستقیماً در سایت نمایش داده می‌شوند.', icon:'book', resources:[
            resource('دوره‌ها','/academy/offerings','title teacher format startsOn price salePrice active',[
                post('دوره جدید','/academy/offerings',course),
                {...post('ویرایش','/academy/offerings/{id}',course,true),edit:true}
            ]),
            resource('ثبت‌نام‌ها','/academy/applications','title username phone plan tuition due currency receipt status createdAt',[
                action('بررسی واریز','/academy/applications/{id}/decision',[
                    choice('decision','تصمیم',['APPROVED','REJECTED']), opt(f('reference','مرجع واریز تأییدشده (برای تأیید الزامی)'))])
            ])
        ]
    },
    crm: {
        title: 'مدیریت ارتباطات', description: 'پرونده مشتری، تعامل‌ها و پیگیری‌ها', icon: 'users', resources: [
            resource('پرونده‌ها', '/crm/profiles', 'displayName partyType lifecycle createdAt', [
                post('پرونده جدید', '/crm/profiles', profile), edit('/crm/profiles/{id}', profile),
                action('ثبت تعامل', '/crm/profiles/{id}/activities', [choice('type', 'نوع تعامل', ['CALL', 'MEETING', 'MESSAGE', 'NOTE']), f('note', 'شرح', 'long')]),
                action('ثبت رضایت', '/crm/profiles/{id}/consents', [choice('channel', 'کانال', ['SMS', 'EMAIL', 'PHONE']),
                    f('purpose', 'هدف'), f('granted', 'رضایت', 'bool', true), f('evidence', 'مستند', 'long')]),
                {
                    label: 'افزودن به دسته',
                    method: 'PUT',
                    path: '/crm/profiles/{id}/segments/{segmentId}',
                    row: true,
                    fields: [p('segmentId', 'شناسه دسته')]
                },
                {
                    label: 'حذف از دسته',
                    method: 'DELETE',
                    path: '/crm/profiles/{id}/segments/{segmentId}',
                    row: true,
                    confirm: true,
                    fields: [p('segmentId', 'شناسه دسته')]
                },
                action('پیگیری جدید', '/crm/profiles/{id}/followups', [f('title', 'عنوان'), f('dueAt', 'موعد', 'time'), opt(f('assigneeId', 'شناسه مسئول'))]),
                action('تیکت جدید', '/crm/profiles/{id}/tickets', [f('subject', 'موضوع'), f('description', 'شرح', 'long')])
            ]),
            resource('تعامل‌ها', '/crm/activities/{parent}', 'id type note occurredAt', [], 'شناسه پرونده'),
            resource('پیگیری‌ها', '/crm/followups/{parent}', 'id title dueAt status', [
                action('تکمیل پیگیری', '/crm/followups/{id}/complete'), action('لغو پیگیری', '/crm/followups/{id}/cancel')
            ], 'شناسه پرونده'),
            resource('سررسیدها', '/crm/due', 'profileId title dueAt assigneeId'),
            resource('رضایت‌ها', '/crm/consents/{parent}', 'channel purpose granted recordedAt', [], 'شناسه پرونده'),
            resource('دسته‌های پرونده', '/crm/profile-segments/{parent}', 'id name', [], 'شناسه پرونده'),
            resource('تاریخچه وضعیت', '/crm/lifecycle-history/{parent}', 'revision previousState currentState recordedAt', [], 'شناسه پرونده'),
            resource('دسته‌های مشتری', '/crm/segments', 'id name', [post('دسته جدید', '/crm/segments', [name])]),
            resource('تیکت‌ها', '/crm/tickets/{parent}', 'id subject status createdAt', [action('بستن تیکت', '/crm/tickets/{id}/close')], 'شناسه پرونده')
        ]
    },
    cms: {
        title: 'مدیریت محتوا', description: 'ویرایش و انتشار صفحات عمومی', icon: 'file', resources: [
            resource('صفحات', '/cms/pages', 'title slug status updatedAt', [
                post('صفحه جدید', '/cms/pages', page), edit('/cms/pages/{id}', page),
                action('انتشار', '/cms/pages/{id}/publish'), action('لغو انتشار', '/cms/pages/{id}/unpublish'),
                {label: 'حذف پیش‌نویس', method: 'DELETE', path: '/cms/pages/{id}', fields: [], row: true, confirm: true}
            ])
        ]
    },
    learning: {
        title: 'یادگیری و ارزیابی', description: 'فصل‌ها، درس‌ها، تکلیف و گواهی', icon: 'layers', resources: [
            resource('فصل‌های دوره', '/lms/chapters/{parent}', 'id title position', [
                post('فصل جدید', '/lms/courses/{parent}/chapters', [f('title', 'عنوان'), f('position', 'ترتیب', 'number', 1)]),
                edit('/lms/courses/{parent}/chapters/{id}', [f('title', 'عنوان'), f('position', 'ترتیب', 'number', 1)])
            ], 'شناسه دوره'),
            resource('درس‌های فصل', '/lms/lessons/{parent}', 'id title position published availableAt', [
                post('درس جدید', '/lms/chapters/{parent}/lessons', lessonFields),
                edit('/lms/chapters/{parent}/lessons/{id}', lessonFields),
                action('انتشار درس', '/lms/lessons/{id}/publish'),
                action('افزودن رسانه', '/lms/lessons/{id}/media', [choice('type', 'نوع رسانه', ['FILE', 'VIDEO']), f('assetReference', 'شناسه رسانه'), f('title', 'عنوان')])
            ], 'شناسه فصل'),
            resource('تکلیف‌های دوره', '/lms/assessment/assignments/{parent}', 'id title maxScore passScore dueAt published', [
                post('تکلیف جدید', '/lms/assessment/courses/{parent}/assignments', [f('title', 'عنوان'), f('instructions', 'دستورالعمل', 'long'),
                    f('maxScore', 'نمره کل', 'number'), f('passScore', 'نمره قبولی', 'number'), opt(f('dueAt', 'مهلت', 'time'))]),
                action('انتشار تکلیف', '/lms/assessment/assignments/{id}/publish')
            ], 'شناسه دوره'),
            resource('قواعد گواهی', '/lms/assessment/rules/{parent}', 'revision requireLessons requireAssignments createdAt', [
                post('نسخه جدید قواعد', '/lms/assessment/courses/{parent}/rules', [
                    f('requireLessons', 'الزام درس‌ها', 'bool', true), f('requireAssignments', 'الزام تکلیف‌ها', 'bool', true)
                ])
            ], 'شناسه دوره'),
            resource('ارسال تکلیف', '/lms/assessment/submissions/{parent}', 'id assignmentId attempt body submittedAt', [
                action('ثبت نمره', '/lms/assessment/submissions/{id}/grades', [f('score', 'نمره', 'number'), f('feedback', 'بازخورد', 'long')]),
                post('ارسال تکلیف', '/lms/assessment/classes/{classId}/enrollments/{parent}/assignments/{assignmentId}/submissions',
                    [p('classId', 'شناسه کلاس'), p('assignmentId', 'شناسه تکلیف'), f('body', 'پاسخ', 'long')])
            ], 'شناسه ثبت‌نام'),
            resource('نمرات', '/lms/assessment/grades/{parent}', 'id revision score feedback gradedAt', [], 'شناسه ارسال'),
            resource('رسانه درس', '/lms/media/{parent}', 'id type assetReference title', [], 'شناسه درس'),
            resource('گواهی هنرجو', '/lms/assessment/certificates/{parent}', 'id studentName courseTitle status issuedAt', [
                action('ابطال گواهی', '/lms/assessment/certificates/{id}/revoke', [reason]),
                post('صدور گواهی', '/lms/assessment/classes/{classId}/enrollments/{parent}/certificates', [p('classId', 'شناسه کلاس')])
            ], 'شناسه ثبت‌نام')
        ]
    },
    notifications: {
        title: 'اعلان‌ها', description: 'قالب‌ها، صف پیام و وضعیت ارسال', icon: 'bell', resources: [
            resource('پیام‌ها', '/notifications/messages', 'id templateKey channel status attempts createdAt', [
                post('پیام جدید', '/notifications/messages', [req(), f('templateKey', 'کلید قالب'), choice('channel', 'کانال', ['EMAIL', 'SMS']),
                    f('recipient', 'گیرنده'), opt(f('profileId', 'شناسه پرونده')), opt(f('consentPurpose', 'هدف رضایت')),
                    f('variables', 'متغیرها', 'json', {}), opt(f('referenceId', 'مرجع')), opt(f('sendAt', 'زمان ارسال', 'time'))]),
                action('لغو پیام', '/notifications/messages/{id}/cancel')
            ]),
            resource('قالب‌ها', '/notifications/templates', 'key channel revision audience body', [
                post('قالب جدید', '/notifications/templates', [f('key', 'کلید'), choice('channel', 'کانال', ['EMAIL', 'SMS']),
                    f('body', 'متن', 'long'), choice('audience', 'مخاطب', ['TRANSACTIONAL', 'CONSENT_REQUIRED'])])
            ]),
            resource('کانال‌ها', '/notifications/providers', 'channel providerKey enabled dailyLimit maxAttempts', [
                {
                    label: 'تنظیم کانال', method: 'PUT', path: '/notifications/providers', fields: [
                        choice('channel', 'کانال', ['EMAIL', 'SMS']), f('providerKey', 'کلید ارائه‌دهنده'),
                        f('enabled', 'فعال', 'bool', true), f('dailyLimit', 'سقف روزانه', 'number', 100),
                        f('maxAttempts', 'تعداد تلاش', 'number', 3)
                    ]
                }
            ]),
            resource('تلاش‌های ارسال', '/notifications/attempts/{parent}', 'attempt outcome code occurredAt', [], 'شناسه پیام'),
            resource('مصرف کانال', '/notifications/usage', 'channel providerKey status count')
        ]
    }
};
