import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { KeycloakService } from 'keycloak-angular';

import { injectModal } from '../../services/modal.service';

@Component({
  selector: 'app-login-prompt',
  templateUrl: './login-prompt.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule, HlmButton, HlmDialogImports],
})
export class LoginPromptComponent {
  private keycloakService = inject(KeycloakService);
  private router = inject(Router);
  private modal = injectModal();

  login() {
    this.keycloakService.login({ redirectUri: window.location.origin + this.router.routerState.snapshot.url });
  }

  cancel() {
    this.modal.close();
  }
}
