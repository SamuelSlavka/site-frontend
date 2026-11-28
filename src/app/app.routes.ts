import { Routes } from '@angular/router';

import { AuthGuard } from './core/guards/auth.guard';
import { AccessDeniedComponent } from './shared/components/access-denied/access-denied.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: '',
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./dashboard/dashboard.routes').then((m) => m.routes),
      },
      {
        path: 'privacy',
        loadChildren: () => import('./privacy/privacy.routes').then((m) => m.routes),
      },
      {
        path: 'wiki',
        loadChildren: () => import('./wiki/wiki.routes').then((m) => m.routes),
      },
      {
        path: 'smart',
        canActivate: [AuthGuard],
        loadChildren: () => import('./smart-home/smart-home.routes').then((m) => m.routes),
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'access-denied',
        component: AccessDeniedComponent,
      },
      {
        path: 'admin',
        canActivate: [AuthGuard],
        loadChildren: () => import('./admin/admin.routes').then((m) => m.routes),
        data: { roles: ['ADMIN'] },
      },
    ],
  },
  {
    path: '**',
    component: NotFoundComponent,
  },
];
