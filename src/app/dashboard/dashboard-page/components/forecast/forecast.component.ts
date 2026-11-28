import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { ScheduledActions } from '@app/core/store/actions/scheduled.actions';
import { ParsedMeasurements } from '@app/core/store/models/measurement.model';
import { ScheduledState } from '@app/core/store/state/scheduled.state';
import { DefaultLabelFormatterCallbackParams, EChartsOption } from 'echarts';
import { Subscription, filter } from 'rxjs';
import { Store } from '@ngxs/store';
import { NgxEchartsDirective } from 'ngx-echarts';
import { TranslateModule } from '@ngx-translate/core';
import { AsyncPipe } from '@angular/common';
import {
  CHART_COLORS,
  areaLine,
  chartBase,
  chartLegend,
  chartTooltip,
  dashedLine,
  timeXAxis,
  valueYAxis,
} from '@app/shared/charts/chart-theme';

@Component({
    selector: 'app-forecast',
    templateUrl: './forecast.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgxEchartsDirective, TranslateModule, AsyncPipe]
})
export class ForecastComponent implements OnInit, OnDestroy {
  private store = inject(Store);

  private subscription: Subscription = new Subscription();
  forecast$ = this.store.select(ScheduledState.forecast);

  public options!: EChartsOption;
  public updateOptions: EChartsOption = {};

  ngOnInit(): void {
    this.store.dispatch(new ScheduledActions.GetLatestForecast());

    this.subscription.add(
      this.forecast$.pipe(filter((f) => f != null)).subscribe((forecast) => {
        console.log(forecast);
        this.refreshOptions(forecast);
      }),
    );

    this.options = {
      ...chartBase,
      legend: { ...chartLegend, data: ['Temperature', 'Precipitation'] },
      xAxis: timeXAxis,
      grid: { top: 32, bottom: 24, right: 40, left: 32 },
      tooltip: {
        ...chartTooltip,
        formatter: (params) => {
          const [temperature, humidity] = params as DefaultLabelFormatterCallbackParams[];
          const value = (p: DefaultLabelFormatterCallbackParams) => (p.data as [unknown, number])[1];
          return `${value(temperature)} °C </br> ${Math.round(value(humidity) * 100)} %`;
        },
      },
      yAxis: [
        valueYAxis('{value}°', true),
        // OpenWeather 'pop' is a 0..1 probability.
        valueYAxis((v) => `${Math.round(v * 100)}%`, false, { min: 0, max: 1 }),
      ],
      series: [
        areaLine(CHART_COLORS.primary, 0, 'Temperature'),
        dashedLine(CHART_COLORS.secondary, 1, 'Precipitation'),
      ],
    };
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private refreshOptions(forecast: ParsedMeasurements) {
    this.updateOptions = {
      series: [
        { sampling: 'average', name: 'Temperature', type: 'line', data: forecast.temperature },
        { sampling: 'average', name: 'Precipitation', type: 'line', data: forecast.pop },
      ],
    };
  }
}
