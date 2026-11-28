import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {
  ApplicationConfig,
  importProvidersFrom,
  inject,
  provideAppInitializer,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideStore } from '@ngxs/store';
import { KeycloakAngularModule, KeycloakBearerInterceptor, KeycloakService } from 'keycloak-angular';
import { provideToastr } from 'ngx-toastr';
import { initializer } from 'src/utils/app-init';

import { routes } from './app.routes';
import { ApiLoaderInterceptor } from './core/interceptors/api-loader.interceptor';
import { ApiPrefixInterceptor } from './core/interceptors/api-prefix.interceptor';
import { HttpErrorInterceptor } from './core/interceptors/http-error.interceptor';
import { MeasurementState } from './core/store/state/measurements.state';
import { ScheduledState } from './core/store/state/scheduled.state';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    provideAnimations(),
    provideStore([MeasurementState, ScheduledState]),
    importProvidersFrom(
      KeycloakAngularModule,
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      }),
    ),
    provideToastr({ timeOut: 1500, progressBar: true, positionClass: 'toast-bottom-right' }),
    KeycloakService,
    { provide: HTTP_INTERCEPTORS, useClass: ApiLoaderInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ApiPrefixInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: KeycloakBearerInterceptor, multi: true },
    provideAppInitializer(() => initializer(inject(KeycloakService))()),
  ],
};
