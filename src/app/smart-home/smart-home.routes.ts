import { Routes } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';

import { SmartHomePageComponent } from './smart-home-page/smart-home-page.component';

export const routes: Routes = [
  {
    path: '',
    component: SmartHomePageComponent,
    providers: [provideEchartsCore({ echarts: () => import('echarts') })],
  },
];
