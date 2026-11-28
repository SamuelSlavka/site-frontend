import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateArticle, EditArticle } from '@app/wiki/store/models/article.model';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleHelp } from '@ng-icons/lucide';
import { TranslateModule } from '@ngx-translate/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCheckbox } from '@spartan-ng/helm/checkbox';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';

import { injectModal } from '@app/shared/services/modal.service';

export interface ArticleFormContext {
  isEdit: boolean;
  initData: EditArticle;
}

@Component({
  selector: 'app-article-form',
  templateUrl: './article-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    NgIcon,
    HlmButton,
    HlmCheckbox,
    HlmDialogImports,
    HlmInput,
    HlmLabel,
    HlmTooltip,
  ],
  providers: [provideIcons({ lucideCircleHelp })],
})
export class ArticleFormComponent implements OnInit {
  private modal = injectModal<ArticleFormContext, CreateArticle>();
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  isEdit = this.modal.context.isEdit ?? false;
  initData = this.modal.context.initData;

  form = this.fb.nonNullable.group({
    title: [this.initData?.title ?? '', Validators.required],
    isPrivate: this.initData?.isPrivate ?? false,
    isPubliclyEditable: this.initData?.isPubliclyEditable ?? false,
  });

  ngOnInit() {
    this.form.controls.isPrivate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((change) => {
      if (change) {
        this.form.patchValue({ isPubliclyEditable: false });
      }
    });

    this.form.controls.isPubliclyEditable.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((change) => {
        if (change) {
          this.form.patchValue({ isPrivate: false });
        }
      });
  }

  save() {
    this.modal.close(this.form.getRawValue());
  }

  cancel() {
    this.modal.close();
  }
}
