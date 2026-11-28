import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RevisionDto } from '@app/wiki/store/models/revision.model';
import { BsModalRef, ModalOptions } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-section-form',
    templateUrl: './section-form.component.html',
    styleUrls: ['./section-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, ReactiveFormsModule, TranslateModule]
})
export class SectionFormComponent implements OnInit {
  options = inject(ModalOptions);
  private bsModalRef = inject(BsModalRef);
  private fb = inject(FormBuilder);

  isEdit = false;
  initData!: RevisionDto;
  form!: FormGroup;
  public onClose = new Subject<string>();

  ngOnInit() {
    this.form = this.fb.group({
      title: [this.initData?.title, Validators.required],
      text: [this.initData?.text, Validators.required],
    });
  }

  save() {
    this.onClose.next(this.form.value);
    this.bsModalRef.hide();
  }

  cancel() {
    this.bsModalRef.hide();
  }

  autoResize(textArea: HTMLTextAreaElement) {
    textArea.style.height = '';
    textArea.style.height = `${textArea.scrollHeight + 3}px`;
  }
}
