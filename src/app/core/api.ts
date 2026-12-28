import {Injectable, inject} from '@angular/core';
import {HttpClient, HttpErrorResponse, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';

export type Row = Record<string, unknown>;
export type PublicProduct = { id: string; name: string; category: string | null; variantLabel: string | null; unitName: string; price: number; discountAmount: number; currency: string; availableQuantity: number };
export type PublicCourse = { id: string; title: string; level: string; syllabus: string; tuition: number; currency: string; classId: string | null; instructorName: string | null; startsOn: string | null; endsOn: string | null; availableSeats: number | null };
export type Report = {
    from: string; to: string; timeZone: string;
    sales?: Row[]; purchases?: Row[]; enrollments?: Row[]; lowStockSnapshot?: Row[];
    outstandingSnapshot?: Row[]; profiles?: Row[]; notifications?: Row[];
};

@Injectable({providedIn: 'root'})
export class PlatformApi {
    private readonly http = inject(HttpClient);
    private readonly root = '/api/v1/tenant';

    get<T>(path: string): Observable<T> {
        return this.http.get<T>(this.root + path);
    }

    send<T = unknown>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Observable<T> {
        return this.http.request<T>(method, this.root + path, {body});
    }

    report(from?: string, to?: string): Observable<Report> {
        let params = new HttpParams();
        if (from) params = params.set('from', from);
        if (to) params = params.set('to', to);
        return this.http.get<Report>(this.root + '/reports/operations', {params});
    }

    preview(type: string, file: File): Observable<Row> {
        const data = new FormData();
        data.append('type', type);
        data.append('file', file);
        return this.http.post<Row>(this.root + '/data-import/preview', data);
    }

    template(type: string): Observable<Blob> {
        return this.http.get(this.root + '/data-import/templates/' + type, {responseType: 'blob'});
    }

    publicPages(slug: string): Observable<Row[]> {
        return this.http.get<Row[]>('/api/v1/public/' + encodeURIComponent(slug) + '/pages');
    }

    publicSite(slug: string): Observable<Row> {
        return this.http.get<Row>('/api/v1/public/' + encodeURIComponent(slug));
    }

    publicPage(slug: string, page: string): Observable<Row> {
        return this.http.get<Row>('/api/v1/public/' + encodeURIComponent(slug) + '/pages/' + encodeURIComponent(page));
    }

    publicProducts(slug: string): Observable<PublicProduct[]> {
        return this.http.get<PublicProduct[]>('/api/v1/public/' + encodeURIComponent(slug) + '/products');
    }

    publicCourses(slug: string): Observable<PublicCourse[]> {
        return this.http.get<PublicCourse[]>('/api/v1/public/' + encodeURIComponent(slug) + '/courses');
    }

    customerCart(): Observable<Row[]> { return this.get<Row[]>('/portal/shop/cart'); }
    customerOrders(): Observable<Row[]> { return this.get<Row[]>('/portal/shop/orders'); }
    customerPortalSite(): Observable<{displayName: string; publicSlug: string | null}> {
        return this.get<{displayName: string; publicSlug: string | null}>('/portal/site');
    }
    customerEnrollments(): Observable<Row[]> { return this.get<Row[]>('/portal/academy/enrollments'); }
    customerEnroll(classId: string): Observable<{id: string}> {
        return this.send('POST', '/portal/academy/classes/' + encodeURIComponent(classId) + '/enrollments');
    }
    customerCheckout(input: {requestId: string; customerName: string; customerPhone: string; deliveryAddress: string}): Observable<{id: string}> {
        return this.send('POST', '/portal/shop/checkout', input);
    }
}

export function errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
        if (error.status === 0) return 'ارتباط با سرور برقرار نشد. وضعیت بک‌اند را بررسی کنید.';
        if (error.status === 401) return 'نشست معتبر نیست یا منقضی شده؛ دوباره وارد شوید.';
        if (error.status === 403) return 'حساب شما مجوز انجام این عملیات را ندارد.';
        const detail = error.error?.detail ?? error.error?.message;
        return typeof detail === 'string' ? detail : 'درخواست انجام نشد. کد پاسخ ' + error.status;
    }
    return 'خطایی در انجام درخواست رخ داد.';
}
