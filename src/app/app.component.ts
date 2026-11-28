import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { RouterOutlet } from '@angular/router';
import { HlmToaster } from '@spartan-ng/helm/sonner';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterOutlet, HlmToaster]
})
export class AppComponent {
  constructor() {
    const translate = inject(TranslateService);

    translate.reloadLang('en');
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    translate.use('en');
  }
}
