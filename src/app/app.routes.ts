import { Routes } from '@angular/router';
import { redirectAuthenticated, requireAuth } from './core/auth';

export const routes: Routes = [
  { path: 'login', canActivate: [redirectAuthenticated], loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: '', pathMatch: 'full', canActivate: [requireAuth], loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'workspace/:section', canActivate: [requireAuth], loadComponent: () => import('./features/workspace/workspace.component').then(m => m.WorkspaceComponent) },
  { path: 'imports', canActivate: [requireAuth], loadComponent: () => import('./features/imports/imports.component').then(m => m.ImportsComponent) },
  { path: 'learning-room/:classId/:enrollmentId', canActivate: [requireAuth], loadComponent: () => import('./features/learning-room/learning-room.component').then(m => m.LearningRoomComponent) },
  { path: 'learning-room/:classId', canActivate: [requireAuth], loadComponent: () => import('./features/learning-room/learning-room.component').then(m => m.LearningRoomComponent) },
  { path: 'settings', canActivate: [requireAuth], loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },
  { path: 'site/:slug', loadComponent: () => import('./features/site/site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug/:page', loadComponent: () => import('./features/site/site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug', loadComponent: () => import('./features/site/site.component').then(m => m.SiteComponent) },
  { path: '**', redirectTo: '' }
];
