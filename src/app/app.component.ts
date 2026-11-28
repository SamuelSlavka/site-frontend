import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [RouterOutlet]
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
