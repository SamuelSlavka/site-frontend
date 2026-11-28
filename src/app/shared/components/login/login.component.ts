import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '@app/wiki/services/session.service';
import { KeycloakService } from 'keycloak-angular';
import { KeycloakProfile } from 'keycloak-js';
import { BehaviorSubject, Subject } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { AsyncPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AsyncPipe, TranslateModule, NgIcon, HlmButton, HlmDropdownMenuImports],
    providers: [provideIcons({ lucideChevronDown })]
})
export class LoginComponent {
  private keycloakService = inject(KeycloakService);
  private sessionService = inject(SessionService);
  private router = inject(Router);

  isAdmin$: BehaviorSubject<boolean> = this.sessionService.isAdmin$;
  isLoggedIn$: BehaviorSubject<boolean> = this.sessionService.isLoggedIn$;
  showActions$: BehaviorSubject<boolean> = this.sessionService.showActions$;
  profile$: Subject<KeycloakProfile | undefined> = this.sessionService.profile$;
  email = '';

  toggleShowActions() {
    const show = this.showActions$.getValue();
    this.sessionService.showActions$.next(!show);
  }

  goToAdmin() {
    this.router.navigate(['admin']);
  }

  logout() {
    const route = this.router.routerState.snapshot.url.split('/');
    switch (route[1]) {
      case 'wiki':
        this.keycloakService.logout(window.location.origin + '/wiki');
        break;
      default:
        this.keycloakService.logout(window.location.origin);
    }
  }

  login() {
    this.keycloakService.login({ redirectUri: window.location.origin + this.router.routerState.snapshot.url });
  }
}
