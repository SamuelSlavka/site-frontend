import { provideEchartsCore } from 'ngx-echarts';
import { NgxsModule } from '@ngxs/store';
import { MeasurementState } from 'src/app/core/store/state/measurements.state';
import { ScheduledState } from 'src/app/core/store/state/scheduled.state';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmartHomePageComponent } from './smart-home-page.component';

describe('SmartHomePageComponent', () => {
  let component: SmartHomePageComponent;
  let fixture: ComponentFixture<SmartHomePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmartHomePageComponent, NgxsModule.forFeature([MeasurementState, ScheduledState])],
      providers: [provideEchartsCore({ echarts: () => import('echarts') })],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SmartHomePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
