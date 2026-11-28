import { Component, OnInit, inject, ChangeDetectionStrategy, DestroyRef, DOCUMENT } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScheduledActions } from '@app/core/store/actions/scheduled.actions';
import { Weather } from '@app/core/store/models/scheduled.model';
import { Store } from '@ngxs/store';
import { Observable, filter } from 'rxjs';
import { ScheduledState } from '@app/core/store/state/scheduled.state';
import { TranslateModule } from '@ngx-translate/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { CountUpDirective } from '@app/shared/directives/count-up.directive';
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

/** OpenWeather "main" condition group -> page mood / icon animation (see tailwind.css). */
const CONDITION_MOODS: Record<string, string> = {
  Clear: 'clear',
  Clouds: 'clouds',
  Rain: 'rain',
  Drizzle: 'rain',
  Thunderstorm: 'storm',
  Snow: 'snow',
};

@Component({
    selector: 'app-weather',
    templateUrl: './weather.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslateModule, AsyncPipe, DecimalPipe, NgIcon, CountUpDirective],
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
  private document = inject(DOCUMENT);

  weather$!: Observable<Weather | null>;

  constructor() {
    this.weather$ = this.store.select(ScheduledState.weather);

    // Tint the page glow to match the current sky. Stays set across routes until the next reading.
    this.weather$
      .pipe(filter((weather): weather is Weather => !!weather), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((weather) => (this.document.documentElement.dataset['mood'] = this.pageMood(weather)));
  }

  icon(condition: string): string {
    return CONDITION_ICONS[condition] ?? 'lucideCloudFog';
  }

  /** Animation class for the condition glyph. */
  mood(condition: string): string {
    return CONDITION_MOODS[condition] ?? 'fog';
  }

  /** Clear skies after sunset read as night; other conditions keep their own tint. */
  private pageMood(weather: Weather): string {
    const mood = this.mood(weather.weather[0]?.main);
    const now = Date.now() / 1000;
    const { sunrise, sunset } = weather.sys ?? {};
    const isNight = !!sunrise && !!sunset && (now < sunrise || now > sunset);
    return isNight && (mood === 'clear' || mood === 'clouds') ? 'night' : mood;
  }

  ngOnInit(): void {
    this.store.dispatch(new ScheduledActions.GetLatestWeather());
  }
}
