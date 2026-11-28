import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { HlmButton } from '@spartan-ng/helm/button';
@Component({
    selector: 'app-access-denied',
    templateUrl: './access-denied.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TranslateModule, HlmButton]
})
export class AccessDeniedComponent {
  private router = inject(Router);

  message = 'message';

  back() {
    this.router.navigate(['']);
  }
}
