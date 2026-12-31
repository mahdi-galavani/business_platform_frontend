import {Injectable, computed, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {CanActivateFn, Router} from '@angular/router';
import {Observable, catchError, map, of, shareReplay, tap, throwError} from 'rxjs';
import {canSeeItem, itemFor} from '../layout/navigation';

export type LoginResponse = { accessToken: string; tenantId: string };
export type LoginRequest = { username: string; password: string; tenantId?: string };
export type RegisterRequest = {
    username: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    address?: string;
    nationalId?: string;
    slug?: string;
};
export type CurrentUser = {
    userId: string;
    tenantId: string;
    username: string;
    permissions: string[];
    modules: string[];
};

const CUSTOMER_SELF_PERMISSIONS = ['identity.profile.read', 'identity.profile.update'];

/** Admin workspaces require at least one permission beyond self-service profile access. */
export function landingRouteFor(user: CurrentUser | null | undefined): '/admin' | '/account' {
    if (!user) return '/account';
    const hasManagementPermission = user.permissions.some(permission => !CUSTOMER_SELF_PERMISSIONS.includes(permission));
    return hasManagementPermission ? '/admin' : '/account';
}

export function isCustomerUser(user: CurrentUser | null | undefined): boolean {
    return landingRouteFor(user) === '/account';
}

export function safeReturnTarget(raw: string | null | undefined, user: CurrentUser | null | undefined): string {
    if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/login') || raw.startsWith('/register')) {
        return landingRouteFor(user);
    }
    if (isCustomerUser(user) && /^\/(admin|workspace|users|access|settings|imports)(\/|$|\?)/.test(raw)) {
        return '/account';
    }
    return raw;
}

@Injectable({providedIn: 'root'})
export class AuthSession {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);
    private readonly tokenState = signal<string | null>(this.readStoredToken());
    private readonly currentUserState = signal<CurrentUser | null>(null);
    private meRequest: Observable<CurrentUser> | null = null;
    readonly authenticated = this.tokenState.asReadonly();
    readonly currentUser = this.currentUserState.asReadonly();
    readonly permissions = computed(() => this.currentUserState()?.permissions ?? []);
    readonly modules = computed(() => this.currentUserState()?.modules ?? []);

    constructor() {
        if (this.tokenState()) {
            // نشست ذخیره‌شده: مجوزها و ماژول‌ها را برای نمایش منوها و محافظت مسیرها بازیابی می‌کنیم.
            this.loadCurrentUser().subscribe({error: () => { /* pages handle expired sessions */ }});
        }
    }

    login(request: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>('/api/v1/auth/login', request).pipe(
            tap(response => this.applySession(response))
        );
    }

    /** Public customer self-registration; the backend creates the account with the customer role and opens a session. */
    register(request: RegisterRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>('/api/v1/auth/register', request).pipe(
            tap(response => this.applySession(response))
        );
    }

    private applySession(response: LoginResponse): void {
        this.tokenState.set(response.accessToken);
        this.currentUserState.set(null);
        this.meRequest = null;
        try { sessionStorage.setItem('fandogh.accessToken', response.accessToken); } catch { /* storage may be disabled */ }
        this.loadCurrentUser(true).subscribe({error: () => { /* gated menus simply stay hidden */ }});
    }

    /** هویت، مجوزها و ماژول‌های نشست جاری؛ نتیجه تا زمان خروج یا درخواست اجباری کش می‌شود. */
    loadCurrentUser(force = false): Observable<CurrentUser> {
        const cached = this.currentUserState();
        if (cached && !force) return of(cached);
        if (!force && this.meRequest) return this.meRequest;
        this.meRequest = this.http.get<CurrentUser>('/api/v1/auth/me').pipe(
            map(user => ({
                ...user,
                permissions: Array.isArray(user.permissions) ? user.permissions : [],
                modules: Array.isArray(user.modules) ? user.modules : []
            })),
            tap(user => this.currentUserState.set(user)),
            catchError(error => {
                this.meRequest = null;
                return throwError(() => error);
            }),
            shareReplay(1)
        );
        return this.meRequest;
    }

    hasPermission(permission: string): boolean {
        return this.currentUserState()?.permissions.includes(permission) ?? false;
    }

    hasAnyPermission(permissions: string[]): boolean {
        const granted = this.currentUserState()?.permissions ?? [];
        return permissions.some(permission => granted.includes(permission));
    }

    hasModule(moduleKey: string): boolean {
        return this.currentUserState()?.modules.includes(moduleKey) ?? false;
    }

    hasAnyModule(moduleKeys: string[]): boolean {
        const enabled = this.currentUserState()?.modules ?? [];
        return moduleKeys.some(moduleKey => enabled.includes(moduleKey));
    }

    logout(): void {
        const token = this.tokenState();
        if (!token) {
            this.clearSession();
            void this.router.navigateByUrl('/login');
            return;
        }
        this.http.post<void>('/api/v1/auth/logout', {}, {headers: {Authorization: `Bearer ${token}`}})
            .subscribe({
                complete: () => this.clearSession(),
                error: () => this.clearSession()
            });
    }

    private clearSession(): void {
        this.tokenState.set(null);
        this.currentUserState.set(null);
        this.meRequest = null;
        this.clearStoredToken();
        void this.router.navigateByUrl('/login');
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

function permissionCheck(check: (user: CurrentUser) => boolean): CanActivateFn {
    return (_route, state) => {
        const auth = inject(AuthSession);
        const router = inject(Router);
        if (!auth.authenticated()) {
            return router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}});
        }
        const cached = auth.currentUser();
        if (cached && check(cached)) return true;
        if (cached) return router.createUrlTree([landingRouteFor(cached)]);
        return auth.loadCurrentUser().pipe(
            map(user => check(user) ? true : router.createUrlTree([landingRouteFor(user)])),
            catchError(() => of(router.createUrlTree(['/account'])))
        );
    };
}

/** فقط کاربرانی که مجوز مشخص‌شده را دارند به مسیر دسترسی پیدا می‌کنند. */
export const requirePermission = (permission: string): CanActivateFn =>
    permissionCheck(user => user.permissions.includes(permission));

/** دسترسی به مسیر با داشتن حداقل یکی از مجوزهای داده‌شده. */
export const requireAnyPermission = (permissions: string[]): CanActivateFn =>
    permissionCheck(user => permissions.some(permission => user.permissions.includes(permission)));

/** دسترسی به میزکار هر بخش بر اساس مجوز و فعال بودن ماژول همان بخش. */
export const requireSectionAccess: CanActivateFn = (route, state) => {
    const auth = inject(AuthSession);
    const router = inject(Router);
    if (!auth.authenticated()) {
        return router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}});
    }
    const item = itemFor(route.paramMap.get('section') ?? '');
    if (!item) return router.createUrlTree(['/admin']);
    const check = (user: CurrentUser) => canSeeItem(item, user.permissions, user.modules);
    const cached = auth.currentUser();
    if (cached && check(cached)) return true;
    if (cached) return router.createUrlTree([landingRouteFor(cached)]);
    return auth.loadCurrentUser().pipe(
        map(user => check(user) ? true : router.createUrlTree([landingRouteFor(user)])),
        catchError(() => of(router.createUrlTree(['/account'])))
    );
};

/** Admin workspace requires a management permission beyond self-service customer access. */
export const requireManagementAccess: CanActivateFn = (_route, state) => {
    const auth = inject(AuthSession);
    const router = inject(Router);
    if (!auth.authenticated()) {
        return router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}});
    }
    const cached = auth.currentUser();
    if (cached) return landingRouteFor(cached) === '/admin' ? true : router.createUrlTree(['/account']);
    return auth.loadCurrentUser().pipe(
        map(user => landingRouteFor(user) === '/admin' ? true : router.createUrlTree(['/account'])),
        catchError(() => of(router.createUrlTree(['/account'])))
    );
};

export const redirectAuthenticated: CanActivateFn = (route) => {
    const auth = inject(AuthSession);
    const router = inject(Router);
    if (!auth.authenticated()) return true;
    const rawTarget = route.queryParamMap.get('returnUrl') ?? '';
    if (rawTarget.startsWith('/') && !rawTarget.startsWith('//') && !rawTarget.startsWith('/login')
        && !rawTarget.startsWith('/register')) {
        return router.parseUrl(rawTarget);
    }
    const cached = auth.currentUser();
    if (cached) return router.parseUrl(landingRouteFor(cached));
    return auth.loadCurrentUser().pipe(
        map(user => router.parseUrl(landingRouteFor(user))),
        catchError(() => of(true))
    );
};
