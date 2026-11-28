import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DevicesService } from '@app/core/services/devices.service';
import { SimpleDevice } from '@app/core/store/models/device.model';
import { ToastrService } from 'ngx-toastr';
import { Observable, take } from 'rxjs';
import { NavComponent } from '../shared/components/nav/nav.component';
import { NgClass, AsyncPipe } from '@angular/common';
import { BasePageComponent } from '../shared/components/base-page/base-page.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-admin',
    templateUrl: './admin.component.html',
    styleUrls: ['./admin.component.css'],
    imports: [NavComponent, FormsModule, ReactiveFormsModule, NgClass, BasePageComponent, AsyncPipe, TranslateModule]
})
export class AdminComponent implements OnInit {
  private toastr = inject(ToastrService);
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
        this.toastr.success('device created');
        this.fetchDevices();
      },
      error: () => {
        this.toastr.error('creation failed');
      },
    });
  }

  deleteDevice(id: string | undefined) {
    this.devicesService.deleteDevice(id).subscribe({
      next: () => {
        this.toastr.success('device deleted');
        this.fetchDevices();
      },
      error: () => {
        this.toastr.error('delete failed');
      },
    });
  }

  fetchDevices() {
    this.devices$ = this.devicesService.getAllSmallDevices();
    this.devices$.pipe(take(1)).subscribe({
      error: (error) => {
        this.toastr.error('fetch failed');
        console.error(error);
      },
    });
  }

  back() {
    this.router.navigate(['']);
  }
}
