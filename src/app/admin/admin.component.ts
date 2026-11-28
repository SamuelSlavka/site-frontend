import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DevicesService } from '@app/core/services/devices.service';
import { SimpleDevice } from '@app/core/store/models/device.model';
import { NotificationService } from '@app/core/services/notification.service';
import { Observable, take } from 'rxjs';
import { NavComponent } from '../shared/components/nav/nav.component';
import { AsyncPipe } from '@angular/common';
import { BasePageComponent } from '../shared/components/base-page/base-page.component';
import { TranslateModule } from '@ngx-translate/core';

import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCheckbox } from '@spartan-ng/helm/checkbox';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
@Component({
    selector: 'app-admin',
    templateUrl: './admin.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavComponent, FormsModule, ReactiveFormsModule, BasePageComponent, AsyncPipe, TranslateModule, HlmButton, HlmCheckbox, HlmInput, HlmLabel]
})
export class AdminComponent implements OnInit {
  private notify = inject(NotificationService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private devicesService = inject(DevicesService);

  form!: FormGroup;
  devices$!: Observable<SimpleDevice[]>;

  ngOnInit() {
    this.fetchDevices();
    this.form = this.fb.group({
      name: [null, Validators.required],
      isMain: [false],
    });
  }

  createDevice() {
    this.devicesService.createDevice(this.form.value).subscribe({
      next: () => {
        this.notify.success('device created');
        this.fetchDevices();
      },
      error: () => {
        this.notify.error('creation failed');
      },
    });
  }

  deleteDevice(id: string | undefined) {
    this.devicesService.deleteDevice(id).subscribe({
      next: () => {
        this.notify.success('device deleted');
        this.fetchDevices();
      },
      error: () => {
        this.notify.error('delete failed');
      },
    });
  }

  fetchDevices() {
    this.devices$ = this.devicesService.getAllSmallDevices();
    this.devices$.pipe(take(1)).subscribe({
      error: (error) => {
        this.notify.error('fetch failed');
        console.error(error);
      },
    });
  }

  back() {
    this.router.navigate(['']);
  }
}
