import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';

import { injectModal } from '../../services/modal.service';

export interface InputModalContext {
  label: string;
}

@Component({
  selector: 'app-input-modal',
  templateUrl: './input-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslateModule, HlmButton, HlmDialogImports, HlmInput],
})
export class InputModalComponent {
  private modal = injectModal<InputModalContext, string>();
  private fb = inject(FormBuilder);

  label = this.modal.context.label ?? '';
  form = this.fb.group({
    input: ['', Validators.required],
  });

  save() {
    this.modal.close(this.form.value.input ?? '');
  }

  cancel() {
    this.modal.close();
  }
}
