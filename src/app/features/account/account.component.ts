import {Component, computed, DestroyRef, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {PlatformApi, Row, errorMessage} from '../../core/api';
import {AuthSession} from '../../core/auth';
import {ORDER_STATUS_META, Order, OrderStatus} from '../../domain/models/commerce.models';
import {ORDER_REPOSITORY} from '../../domain/ports/repositories';
import {SiteConfigService} from '../../domain/site.config';
import {formatJalaliValue} from '../../shared/date/jalali';
import {IconComponent} from '../../shared/ui/icon.component';
import {StatusIndicatorComponent, StatusTone} from '../../shared/ui/status-indicator/status-indicator.component';
import {PortalFooterComponent} from '../../shared/ui/portal-footer.component';
import {PortalHeaderComponent} from '../../shared/ui/portal-header.component';

@Component({
    selector: 'app-account',
    imports: [FormsModule, RouterLink, PortalHeaderComponent, PortalFooterComponent, IconComponent, StatusIndicatorComponent],
    templateUrl: './account.component.html'
})
export class AccountComponent {
    private readonly http = inject(HttpClient);
    private readonly destroy = inject(DestroyRef);
    readonly playing = signal('');
    readonly player = signal('');
    readonly youtube = signal('');
    readonly loadingVideo = signal(false);

    closeVideo() {
        if (this.player()) URL.revokeObjectURL(this.player());
        this.player.set('');
        this.youtube.set('');
        this.playing.set('');
    }

    play(item: Row) {
        if (this.loadingVideo()) return;
        this.closeVideo();
        const id = String(item['enrollmentId']);
        this.loadingVideo.set(true);
        this.playing.set(id);
        this.http.get('/api/v1/tenant/portal/academy/enrollments/' + encodeURIComponent(id) + '/video',
            {responseType: 'blob'}).pipe(takeUntilDestroyed(this.destroy)).subscribe({
            next: async blob => {
                if (blob.type === 'video/mp4') this.player.set(URL.createObjectURL(blob));
                else {
                    const code = await blob.text();
                    if (/^[A-Za-z0-9_-]{11}$/.test(code)) this.youtube.set('https://www.youtube.com/watch?v=' + code);
                    else this.error.set('ویدیو در دسترس نیست.');
                }
                this.loadingVideo.set(false);
            },
            error: () => {
                this.loadingVideo.set(false);
                this.error.set('مشاهده ویدیو نیاز به ثبت‌نام و تأیید پرداخت کامل دارد.');
            }
        });
    }

    private readonly api = inject(PlatformApi);
    private readonly orderRepo = inject(ORDER_REPOSITORY);
    private readonly auth = inject(AuthSession);
    private readonly siteConfig = inject(SiteConfigService);

    readonly slug = computed(() => this.siteConfig.brand().slug || 'fandoq');
    readonly profile = signal<Row | null>(null);
    readonly orders = signal<Order[]>([]);
    readonly applications = signal<Row[]>([]);
    readonly enrollments = signal<Row[]>([]);
    readonly error = signal('');
    readonly message = signal('');
    readonly editing = signal(false);
    readonly saving = signal(false);
    editModel = {firstName: '', lastName: '', phoneNumber: '', address: '', nationalId: ''};

    constructor() {
        this.destroy.onDestroy(() => this.closeVideo());
        this.api.get<Row>('/users/me').subscribe({
            next: profile => this.profile.set(profile),
            error: error => this.error.set(errorMessage(error))
        });
        this.orderRepo.listOrders().subscribe({
            next: orders => this.orders.set(orders),
            error: error => this.error.set(errorMessage(error))
        });
        this.api.get<Row[]>('/portal/academy/applications').subscribe({
            next: rows => this.applications.set(rows),
            error: err => this.error.set(errorMessage(err))
        });
        this.api.get<Row[]>('/portal/academy/enrollments').subscribe({
            next: rows => this.enrollments.set(Array.isArray(rows) ? rows : []),
            error: err => this.error.set(errorMessage(err))
        });
    }

    startEdit(): void {
        const profile = this.profile();
        if (!profile) return;
        this.editModel = {
            firstName: String(profile['firstName'] ?? ''),
            lastName: String(profile['lastName'] ?? ''),
            phoneNumber: String(profile['phoneNumber'] ?? ''),
            address: String(profile['address'] ?? ''),
            nationalId: String(profile['nationalId'] ?? '')
        };
        this.message.set('');
        this.error.set('');
        this.editing.set(true);
    }

    cancelEdit(): void {
        this.editing.set(false);
    }

    saveProfile(): void {
        if (this.saving()) return;
        const firstName = this.editModel.firstName.trim();
        const lastName = this.editModel.lastName.trim();
        const nationalId = this.editModel.nationalId.trim();
        if (!firstName || !lastName) {
            this.error.set('نام و نام خانوادگی الزامی است.');
            return;
        }
        if (nationalId && !/^[0-9]{10}$/.test(nationalId)) {
            this.error.set('کد ملی باید ۱۰ رقم باشد.');
            return;
        }
        const current = this.profile() ?? {};
        const body = {
            firstName,
            lastName,
            phoneNumber: this.editModel.phoneNumber.trim() || null,
            address: this.editModel.address.trim() || null,
            nationalId: nationalId || null,
            birthDate: current['birthDate'] ?? null,
            description: current['description'] ?? null,
            profileImageUrl: current['profileImageUrl'] ?? null,
            enabled: true
        };
        this.saving.set(true);
        this.error.set('');
        this.message.set('');
        this.api.send<Row>('PUT', '/users/me', body).subscribe({
            next: profile => {
                this.profile.set(profile);
                this.saving.set(false);
                this.editing.set(false);
                this.message.set('اطلاعات پروفایل به‌روزرسانی شد.');
            },
            error: error => {
                this.saving.set(false);
                this.error.set(errorMessage(error));
            }
        });
    }

    logout(): void {
        this.auth.logout();
    }

    name(): string {
        const profile = this.profile();
        return [profile?.['firstName'], profile?.['lastName']].filter(Boolean).join(' ');
    }

    initials(): string {
        return this.name().split(/\s+/).filter(Boolean).map(part => part[0]).slice(0, 2).join('') || 'ک';
    }

    date(value: unknown): string {
        return value ? formatJalaliValue(value, 'date') : 'تاریخ نامشخص';
    }

    term(item: Row): string {
        const start = item['startsOn'] ? formatJalaliValue(item['startsOn'], 'date') : '';
        const end = item['endsOn'] ? formatJalaliValue(item['endsOn'], 'date') : '';
        if (start && end) return `${start} تا ${end}`;
        if (start) return `شروع از ${start}`;
        return 'زمان‌بندی به‌زودی اعلام می‌شود';
    }

    money(value: unknown): string {
        return Number(value ?? 0).toLocaleString('fa-IR');
    }

    currency(code: unknown): string {
        if (code === 'IRR') return 'ریال';
        if (code === 'IRT') return 'تومان';
        return String(code ?? '');
    }

    statusMeta(status: OrderStatus): { label: string; tone: StatusTone } {
        const meta = ORDER_STATUS_META[status];
        if (!meta) return {label: String(status ?? ''), tone: 'neutral'};
        const tone: StatusTone =
            meta.tone === 'success' || meta.tone === 'info' || meta.tone === 'warning' || meta.tone === 'danger'
                ? meta.tone
                : 'neutral';
        return {label: meta.label, tone};
    }

    courseStatus(value: unknown): string {
        return (
            ({
                ENROLLED: 'ثبت‌نام‌شده',
                COMPLETED: 'تکمیل‌شده',
                CANCELLED: 'لغوشده',
                TRANSFERRED: 'منتقل‌شده'
            } as Record<string, string>)[String(value)] ?? String(value ?? '')
        );
    }
}
