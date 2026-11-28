import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RevisionDto } from '@app/wiki/store/models/revision.model';
import { TranslateModule } from '@ngx-translate/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmTextarea } from '@spartan-ng/helm/textarea';

import { injectModal } from '@app/shared/services/modal.service';

export interface SectionFormContext {
  isEdit: boolean;
  initData: RevisionDto;
}

@Component({
  selector: 'app-section-form',
  templateUrl: './section-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslateModule, HlmButton, HlmDialogImports, HlmInput, HlmLabel, HlmTextarea],
})
export class SectionFormComponent {
  private modal = injectModal<SectionFormContext, RevisionDto>();
  private fb = inject(FormBuilder);

  isEdit = this.modal.context.isEdit ?? false;
  initData = this.modal.context.initData;

  form = this.fb.nonNullable.group({
    title: [this.initData?.title ?? '', Validators.required],
    text: [this.initData?.text ?? '', Validators.required],
  });

  save() {
    this.modal.close(this.form.getRawValue());
  }

  cancel() {
    this.modal.close();
  }

  autoResize(textArea: HTMLTextAreaElement) {
    textArea.style.height = '';
    textArea.style.height = `${textArea.scrollHeight + 3}px`;
  }
}
