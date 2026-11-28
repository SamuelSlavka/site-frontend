import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { HlmButton } from '@spartan-ng/helm/button';
@Component({
    selector: 'app-not-found',
    templateUrl: './not-found.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TranslateModule, HlmButton]
})
export class NotFoundComponent {
  private router = inject(Router);

  back() {
    this.router.navigate(['']);
  }
}
