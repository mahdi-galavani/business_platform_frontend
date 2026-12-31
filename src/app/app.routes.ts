import { Routes } from '@angular/router';
import {
  redirectAuthenticated,
  requireAnyPermission,
  requireAuth,
  requireManagementAccess,
  requirePermission,
  requireSectionAccess
} from './core/auth';

export const routes: Routes = [
  { path: 'login', canActivate: [redirectAuthenticated], loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', canActivate: [redirectAuthenticated], loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'account', canActivate: [requireAuth], loadComponent: () => import('./features/account/account.component').then(m => m.AccountComponent) },
  { path: '', pathMatch: 'full', data: { slug: 'fandoq' }, loadComponent: () => import('./features/site/site.component').then(m => m.SiteComponent) },
  { path: 'admin', canActivate: [requireManagementAccess], loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'workspace/:section', canActivate: [requireSectionAccess], loadComponent: () => import('./features/workspace/workspace.component').then(m => m.WorkspaceComponent) },
  {
    path: 'imports',
    canActivate: [requireAnyPermission(['data-import.read', 'data-import.manage'])],
    loadComponent: () => import('./features/imports/imports.component').then(m => m.ImportsComponent)
  },
  { path: 'users', canActivate: [requirePermission('tenant.access.manage')], loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent) },
  { path: 'access', canActivate: [requirePermission('tenant.access.manage')], loadComponent: () => import('./features/access/access.component').then(m => m.AccessComponent) },
  { path: 'learning-room/:classId/:enrollmentId', canActivate: [requireAuth], loadComponent: () => import('./features/learning-room/learning-room.component').then(m => m.LearningRoomComponent) },
  { path: 'customer-learning/:classId/:enrollmentId', canActivate: [requireAuth], data: { customer: true }, loadComponent: () => import('./features/learning-room/learning-room.component').then(m => m.LearningRoomComponent) },
  { path: 'learning-room/:classId', canActivate: [requireAuth], loadComponent: () => import('./features/learning-room/learning-room.component').then(m => m.LearningRoomComponent) },
  {
    path: 'settings',
    canActivate: [requireAnyPermission(['tenant.profile.read', 'tenant.profile.update', 'tenant.module.read', 'tenant.module.manage'])],
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
  },
  {
    path: 'settings/themes',
    canActivate: [requireAnyPermission(['tenant.profile.read', 'tenant.profile.update'])],
    data: { tab: 'appearance' },
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
  },
  {
    path: 'settings/modules',
    canActivate: [requireAnyPermission(['tenant.module.read', 'tenant.module.manage'])],
    data: { tab: 'modules' },
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
  },
  { path: 'site/:slug', loadComponent: () => import('./features/site/site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug/shop', loadComponent: () => import('./features/site/shop.component').then(m => m.ShopComponent) },
  { path: 'site/:slug/courses', loadComponent: () => import('./features/site/courses.component').then(m => m.CoursesComponent) },
  // The storefront cart lives in CartService (drawer) and is completed in the checkout flow.
  { path: 'site/:slug/cart', canActivate: [requireAuth], loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'site/:slug/checkout', canActivate: [requireAuth], loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'site/:slug/checkout/result', canActivate: [requireAuth], loadComponent: () => import('./features/checkout/checkout-result.component').then(m => m.CheckoutResultComponent) },
  { path: 'site/:slug/orders', canActivate: [requireAuth], loadComponent: () => import('./features/orders/orders.component').then(m => m.OrdersComponent) },
  { path: 'site/:slug/:page', loadComponent: () => import('./features/site/site.component').then(m => m.SiteComponent) },
  { path: '**', redirectTo: '' }
];
