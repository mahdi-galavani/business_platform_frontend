import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./dashboard.component').then(m => m.DashboardComponent) },
  { path: 'workspace/:section', loadComponent: () => import('./workspace.component').then(m => m.WorkspaceComponent) },
  { path: 'imports', loadComponent: () => import('./imports.component').then(m => m.ImportsComponent) },
  { path: 'settings', loadComponent: () => import('./settings.component').then(m => m.SettingsComponent) },
  { path: 'site/:slug', loadComponent: () => import('./site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug/:page', loadComponent: () => import('./site.component').then(m => m.SiteComponent) },
  { path: 'site/:slug', loadComponent: () => import('./site.component').then(m => m.SiteComponent) },
  { path: '**', redirectTo: '' }
];
