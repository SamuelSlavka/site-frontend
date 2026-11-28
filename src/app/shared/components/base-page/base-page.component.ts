import { ChangeDetectionStrategy, Component, Input, TemplateRef } from '@angular/core';
import { NavComponent } from '../nav/nav.component';
import { NgTemplateOutlet } from '@angular/common';

@Component({
    selector: 'app-base-page',
    templateUrl: './base-page.component.html',
    styleUrls: ['./base-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NavComponent, NgTemplateOutlet]
})
export class BasePageComponent {
  @Input() showContent: string | null = null;
  @Input() navTemplate: TemplateRef<NavComponent> | null = null;
  @Input() contentTemplate: TemplateRef<unknown> | null = null;
}
