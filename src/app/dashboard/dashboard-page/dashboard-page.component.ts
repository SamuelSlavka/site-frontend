import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '@app/wiki/services/session.service';
import { KeycloakService } from 'keycloak-angular';
import { BehaviorSubject } from 'rxjs';
import { Store } from '@ngxs/store';
import { MeasurementActions } from '@app/core/store/actions/measurement.actions';
import { NavComponent } from '../../shared/components/nav/nav.component';
import { MeasurementComponent } from './components/measurement/measurement.component';
import { WeatherComponent } from './components/weather/weather.component';
import { PictureComponent } from './components/picture/picture.component';
import { ForecastComponent } from './components/forecast/forecast.component';
import { BasePageComponent } from '../../shared/components/base-page/base-page.component';
import { TranslateModule } from '@ngx-translate/core';
import { AsyncPipe } from '@angular/common';

import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpRight, lucideGithub, lucideShieldCheck } from '@ng-icons/lucide';
@Component({
    selector: 'app-dashboard-page',
    templateUrl: './dashboard-page.component.html',
    styleUrls: ['./dashboard-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavComponent, MeasurementComponent, WeatherComponent, PictureComponent, ForecastComponent, BasePageComponent, TranslateModule, AsyncPipe, HlmButton, NgIcon],
    providers: [provideIcons({ lucideArrowUpRight, lucideGithub, lucideShieldCheck })],
})
export class DashboardPageComponent implements OnInit {
  private keycloakService = inject(KeycloakService);
  private router = inject(Router);
  private sessionService = inject(SessionService);
  private store = inject(Store);

  isLoggedIn$: BehaviorSubject<boolean> = this.sessionService.isLoggedIn$;
  isAdmin$: BehaviorSubject<boolean> = this.sessionService.isAdmin$;

  ngOnInit(): void {
    this.store.dispatch(new MeasurementActions.GetLatest());
  }

  logout() {
    this.keycloakService.logout();
  }

  goTo(route: string) {
    this.router.navigate([route]);
  }

  openGit() {
    window.open('https://github.com/SamuelSlavka/', '_blank');
  }
}
