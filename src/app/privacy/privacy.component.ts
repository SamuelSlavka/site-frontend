import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
    selector: 'app-privacy',
    templateUrl: './privacy.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [HlmButton],
})
export class PrivacyComponent {
  private router = inject(Router);

  back() {
    this.router.navigate(['']);
  }
}
