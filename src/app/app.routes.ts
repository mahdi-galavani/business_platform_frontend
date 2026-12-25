import { Routes } from '@angular/router';
import { redirectAuthenticated, requireAuth } from './auth';

export const routes: Routes = [
  { path: 'login', canActivate: [redirectAuthenticated], loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
  { path: '', pathMatch: 'full', canActivate: [requireAuth], loadComponent: () => import('./dashboard.component').then(m => m.DashboardComponent) },
  { path: 'workspace/:section', canActivate: [requireAuth], loadComponent: () => import('./workspace.component').then(m => m.WorkspaceComponent) },
  { path: 'imports', canActivate: [requireAuth], loadComponent: () => import('./imports.component').then(m => m.ImportsComponent) },
  { path: 'learning-room/:classId/:enrollmentId', canActivate: [requireAuth], loadComponent: () => import('./learning-room.component').then(m => m.LearningRoomComponent) },
  { path: 'learning-room/:classId', canActivate: [requireAuth], loadComponent: () => import('./learning-room.component').then(m => m.LearningRoomComponent) },
  { path: 'settings', canActivate: [requireAuth], loadComponent: () => import('./settings.component').then(m => m.SettingsComponent) },
  { path: 'site/:slug', loadComponent: () => import('./site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug/:page', loadComponent: () => import('./site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug', loadComponent: () => import('./site.component').then(m => m.SiteComponent) },
  { path: '**', redirectTo: '' }
];
