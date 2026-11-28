import { Component, HostListener, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MeasurementActions } from '@app/core/store/actions/measurement.actions';
import { ParsedMeasurements } from '@app/core/store/models/measurement.model';
import { MeasurementState } from '@app/core/store/state/measurements.state';
import { Store } from '@ngxs/store';
import { EChartsOption } from 'echarts';
import { Subscription } from 'rxjs';
import { NavComponent } from '../../shared/components/nav/nav.component';
import { NgxEchartsDirective } from 'ngx-echarts';
import { BasePageComponent } from '../../shared/components/base-page/base-page.component';
import { AsyncPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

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
    selector: 'app-smart-home-page',
    templateUrl: './smart-home-page.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavComponent, NgxEchartsDirective, BasePageComponent, AsyncPipe, TranslateModule]
})
export class SmartHomePageComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);

  private subscription: Subscription = new Subscription();
  private gridOffset = '35';

  public options!: EChartsOption;
  public updateOptions: Record<string, EChartsOption> = {};

  loading$ = this.store.select(MeasurementState.loading);
  measurements$ = this.store.select(MeasurementState.allMeasurements);
  devices$ = this.store.select(MeasurementState.allDevices);

  readonly ranges = [
    { label: 'Today', offset: 1 },
    { label: 'Week', offset: 7 },
    { label: 'All', offset: 0 },
  ];
  private selectedRange: Record<string, number> = {};

  activeRange(deviceId: string): number {
    return this.selectedRange[deviceId] ?? 1;
  }

  setOffset(deviceId: string, offset = 0) {
    this.selectedRange[deviceId] = offset;
    this.store.dispatch(new MeasurementActions.GetAll(offset, deviceId));
  }

  @HostListener('window:resize')
  onResize() {
    this.refreshOffset();
  }

  ngOnInit() {
    this.store.dispatch(new MeasurementActions.GetDevices());

    this.subscription.add(
      this.devices$.subscribe((devices) => {
        devices.forEach((device) => {
          this.store.dispatch(new MeasurementActions.GetAll(1, device.id));
        });
      }),
    );

    this.subscription.add(
      this.measurements$.subscribe((measurements) => {
        Object.keys(measurements).forEach((key) => {
          this.refreshOptions(measurements[key], key);
        });
      }),
    );

    this.options = {
      ...chartBase,
      legend: { ...chartLegend, data: ['Temperature', 'Humidity'] },
      xAxis: timeXAxis,
      grid: { top: 36, bottom: 28, right: 40, left: 36 },
      tooltip: chartTooltip,
      yAxis: [valueYAxis('{value}°', true), valueYAxis('{value}%', false)],
      series: [
        areaLine(CHART_COLORS.primary, 0, 'Temperature'),
        dashedLine(CHART_COLORS.secondary, 1, 'Humidity'),
      ],
    };
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private refreshOptions(parsed: ParsedMeasurements, key: string) {
    this.updateOptions[key] = {
      grid: {
        right: this.gridOffset,
        left: this.gridOffset,
      },
      series: [
        { sampling: 'average', name: 'Temperature', type: 'line', data: parsed.temperature },
        { sampling: 'average', name: 'Humidity', type: 'line', data: parsed.humidity },
      ],
    };
  }

  private refreshOffset() {
    if (window.innerWidth <= 576) {
      this.gridOffset = '32';
    } else {
      this.gridOffset = '40';
    }
  }
}
