import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
  },
  {
    path: 'sites',
    canActivate: [authGuard],
    loadComponent: () => import('./features/sites/site-list/site-list').then(m => m.SiteList)
  },
  {
    path: 'sites/:siteId',
    canActivate: [authGuard],
    loadComponent: () => import('./features/sites/site-detail/site-detail').then(m => m.SiteDetail)
  },
  {
    path: 'sites/:siteId/map',
    canActivate: [authGuard],
    loadComponent: () =>import('./features/bookings/site-map/site-map').then(m => m.SiteMap)
  },
  {
    path: 'sites/:siteId/zones/:zoneId',
    canActivate: [authGuard],
    loadComponent: () => import('./features/zones/zone-detail/zone-detail').then(m => m.ZoneDetail)
  },
  {
    path: 'sites/:siteId/my-bookings',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_USER' },
    loadComponent: () =>import('./features/my-bookings/my-bookings').then(m => m.MyBookings)
  },
  {
    path: 'sites/:siteId/manager',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_MANAGER' },
    loadComponent: () => import('./features/manager/manager').then(m => m.Manager)
  },
  {
    path: 'sites/:siteId/manager/bookings',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_MANAGER' },
    loadComponent: () => import('./features/manager/bookings/manager-bookings').then(m => m.ManagerBookings)
  },
  {
    path: 'sites/:siteId/manager/occupancy',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_MANAGER' },
    loadComponent: () => import('./features/manager/occupancy/occupancy').then(m => m.Occupancy)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
