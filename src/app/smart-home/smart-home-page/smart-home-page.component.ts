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

import { HlmButton } from '@spartan-ng/helm/button';
@Component({
    selector: 'app-smart-home-page',
    templateUrl: './smart-home-page.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavComponent, NgxEchartsDirective, BasePageComponent, AsyncPipe, TranslateModule, HlmButton]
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

  setOffset(deviceId: string, offset = 0) {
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
      legend: {
        data: ['Temperature', 'Humidity'],
        textStyle: {
          color: '#8ecae6',
        },
      },
      xAxis: {
        type: 'time',
      },
      grid: {
        right: 40,
        left: 40,
      },
      tooltip: { trigger: 'axis' },
      yAxis: [
        {
          type: 'value',
          name: 'Temp (°C)',
          splitLine: {
            show: false,
          },
        },
        {
          type: 'value',
          name: 'Hum (%)',
          splitLine: {
            show: false,
          },
        },
      ],
      series: [
        {
          name: 'Temperature',
          type: 'line',
          yAxisIndex: 0,
        },
        {
          name: 'Humidity',
          type: 'line',
          yAxisIndex: 1,
        },
      ],
      animationEasing: 'elasticOut',
      animationDelayUpdate: (idx) => idx * 5,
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
        {
          smooth: true,
          sampling: 'average',
          name: 'Temperature',
          type: 'line',
          data: parsed.temperature,
        },
        {
          smooth: true,
          sampling: 'average',
          name: 'Humidity',
          type: 'line',
          data: parsed.humidity,
        },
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
