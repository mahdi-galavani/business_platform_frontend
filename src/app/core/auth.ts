import {Injectable, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {CanActivateFn, Router} from '@angular/router';
import {Observable, tap} from 'rxjs';

export type LoginResponse = { accessToken: string; tenantId: string };
export type LoginRequest = { username: string; password: string; tenantId?: string };

@Injectable({providedIn: 'root'})
export class AuthSession {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);
    private readonly tokenState = signal<string | null>(this.readStoredToken());
    readonly authenticated = this.tokenState.asReadonly();

    login(request: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>('/api/v1/auth/login', request).pipe(
            tap(response => {
                this.tokenState.set(response.accessToken);
                try { sessionStorage.setItem('fandogh.accessToken', response.accessToken); } catch { /* storage may be disabled */ }
            })
        );
    }

    logout(): void {
        const token = this.tokenState();
        if (!token) {
            this.clearStoredToken();
            void this.router.navigateByUrl('/login');
            return;
        }
        this.http.post<void>('/api/v1/auth/logout', {}, {headers: {Authorization: `Bearer ${token}`}})
            .subscribe({
                complete: () => {
                    this.tokenState.set(null);
                    this.clearStoredToken();
                    void this.router.navigateByUrl('/login');
                },
                error: () => {
                    this.tokenState.set(null);
                    this.clearStoredToken();
                    void this.router.navigateByUrl('/login');
                }
            });
    }

    private readStoredToken(): string | null {
        try { return sessionStorage.getItem('fandogh.accessToken'); } catch { return null; }
    }

    private clearStoredToken(): void {
        try { sessionStorage.removeItem('fandogh.accessToken'); } catch { /* storage may be disabled */ }
    }
}

export const authInterceptor = (request: import('@angular/common/http').HttpRequest<unknown>, next: import('@angular/common/http').HttpHandlerFn) => {
    const token = inject(AuthSession).authenticated();
    return next(token ? request.clone({setHeaders: {Authorization: `Bearer ${token}`}}) : request);
};

export const requireAuth: CanActivateFn = (_route, state) => {
    const auth = inject(AuthSession);
    if (auth.authenticated()) return true;
    return inject(Router).createUrlTree(['/login'], {queryParams: {returnUrl: state.url}});
};

export const redirectAuthenticated: CanActivateFn = (route) => {
    const auth = inject(AuthSession);
    if (!auth.authenticated()) return true;
    const rawTarget = route.queryParamMap.get('returnUrl') ?? '';
    const safeTarget = rawTarget.startsWith('/') && !rawTarget.startsWith('//') && !rawTarget.startsWith('/login')
        ? rawTarget
        : '/admin';
    return inject(Router).parseUrl(safeTarget);
};
