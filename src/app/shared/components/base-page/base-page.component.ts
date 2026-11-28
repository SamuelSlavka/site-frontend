import { ChangeDetectionStrategy, Component, Input, TemplateRef, booleanAttribute } from '@angular/core';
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
  /** Wider column for dashboards and charts; default width suits reading. */
  @Input({ transform: booleanAttribute }) wide = false;
}
