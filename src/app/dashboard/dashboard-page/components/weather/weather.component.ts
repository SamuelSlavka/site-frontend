import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { ScheduledActions } from '@app/core/store/actions/scheduled.actions';
import { Weather } from '@app/core/store/models/scheduled.model';
import { Store } from '@ngxs/store';
import { Observable } from 'rxjs';
import { ScheduledState } from '@app/core/store/state/scheduled.state';
import { TranslateModule } from '@ngx-translate/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCloud,
  lucideCloudDrizzle,
  lucideCloudFog,
  lucideCloudLightning,
  lucideCloudRain,
  lucideCloudSnow,
  lucideSun,
} from '@ng-icons/lucide';

/** OpenWeather "main" condition group -> Lucide icon. */
const CONDITION_ICONS: Record<string, string> = {
  Clear: 'lucideSun',
  Clouds: 'lucideCloud',
  Rain: 'lucideCloudRain',
  Drizzle: 'lucideCloudDrizzle',
  Thunderstorm: 'lucideCloudLightning',
  Snow: 'lucideCloudSnow',
};

@Component({
    selector: 'app-weather',
    templateUrl: './weather.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslateModule, AsyncPipe, DecimalPipe, NgIcon],
    providers: [
      provideIcons({
        lucideSun,
        lucideCloud,
        lucideCloudRain,
        lucideCloudDrizzle,
        lucideCloudLightning,
        lucideCloudSnow,
        lucideCloudFog,
      }),
    ],
})
export class WeatherComponent implements OnInit {
  private store = inject(Store);

  weather$!: Observable<Weather | null>;

  constructor() {
    this.weather$ = this.store.select(ScheduledState.weather);
  }

  icon(condition: string): string {
    return CONDITION_ICONS[condition] ?? 'lucideCloudFog';
  }

  ngOnInit(): void {
    this.store.dispatch(new ScheduledActions.GetLatestWeather());
  }
}
