import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';

import { injectModal } from '../../services/modal.service';

export interface ConfirmationModalContext {
  label: string;
}

@Component({
  selector: 'app-confirmation-modal',
  templateUrl: './confirmation-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule, HlmButton, HlmDialogImports],
})
export class ConfirmationModalComponent {
  private modal = injectModal<ConfirmationModalContext, boolean>();

  label = this.modal.context.label ?? 'Are you sure?';

  confirm() {
    this.modal.close(true);
  }
  cancel() {
    this.modal.close(false);
  }
}
