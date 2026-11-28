import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';

const ICONS = {
  plus: 'lucidePlus',
  pen: 'lucidePencil',
  'trash-can': 'lucideTrash2',
} as const;

export type ActionIcon = keyof typeof ICONS;

@Component({
  selector: 'app-action-item',
  templateUrl: './action-item.component.html',
  styleUrls: ['./action-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucidePlus, lucidePencil, lucideTrash2 })],
})
export class ActionItemComponent {
  @Output() action: EventEmitter<void> = new EventEmitter<void>();

  @Input() icon: ActionIcon = 'plus';
  @Input() text: string | undefined;
  @Input() size = 'sm';

  get iconName() {
    return ICONS[this.icon];
  }

  trigger(event: Event) {
    event.stopPropagation();
    this.action.emit();
  }
}
