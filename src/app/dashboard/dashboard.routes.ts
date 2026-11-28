import { Routes } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';

import { DashboardPageComponent } from './dashboard-page/dashboard-page.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardPageComponent,
    providers: [provideEchartsCore({ echarts: () => import('echarts') })],
  },
];
