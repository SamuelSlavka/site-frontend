import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnInit, inject } from '@angular/core';
import { ConfirmationModalComponent } from '@app/shared/components/confirmation-modal/confirmation-modal.component';
import { LoginPromptComponent } from '@app/shared/components/login-prompt/login-prompt.component';
import { HasAccessDirective } from '@app/shared/directives/has-access.directive';
import { ModalService } from '@app/shared/services/modal.service';
import { SessionService } from '@app/wiki/services/session.service';
import { SectionActions } from '@app/wiki/store/actions/section.actions';
import { RevisionDto } from '@app/wiki/store/models/revision.model';
import { SectionDto } from '@app/wiki/store/models/section.model';
import { SectionState } from '@app/wiki/store/state/section.state';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideChevronUp, lucidePlus } from '@ng-icons/lucide';
import { TranslateModule } from '@ngx-translate/core';
import { Store } from '@ngxs/store';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCollapsibleImports } from '@spartan-ng/helm/collapsible';
import { BehaviorSubject, filter, map, Observable } from 'rxjs';

import { RevisionComponent } from '../revision/revision.component';
import { SectionActionsComponent } from '../section-actions/section-actions.component';
import { SectionFormComponent, SectionFormContext } from '../section-form/section-form.component';

const SECTION_FORM_CLASS = 'sm:max-w-3xl';

@Component({
  selector: 'app-section',
  templateUrl: './section.component.html',
  styleUrls: ['./section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    TranslateModule,
    NgIcon,
    HlmButton,
    HlmCollapsibleImports,
    RevisionComponent,
    SectionActionsComponent,
    HasAccessDirective,
  ],
  providers: [provideIcons({ lucideChevronDown, lucideChevronUp, lucidePlus })],
})
export class SectionComponent implements OnInit {
  private sessionService = inject(SessionService);
  private store = inject(Store);
  private modal = inject(ModalService);

  expanded = true;

  @Input() selected!: string;
  @Input() isPublic = false;
  sections$!: Observable<Record<string, SectionDto>>;

  selected$!: Observable<SectionDto | null>;
  isLoggedIn$: Observable<boolean> = this.sessionService.isLoggedIn$;
  showActions$: BehaviorSubject<boolean> = this.sessionService.showActions$;
  ngOnInit(): void {
    this.sections$ = this.store.select(SectionState.selectSections);
    this.selected$ = this.sections$.pipe(map((sections) => sections?.[this.selected] ?? null));
  }

  add(selected: string, isLoggedIn: boolean | null) {
    if (!isLoggedIn) {
      this.modal.open(LoginPromptComponent);
      return;
    }
    this.modal
      .open<RevisionDto>(SectionFormComponent, {}, { contentClass: SECTION_FORM_CLASS })
      .subscribe((revision) => {
        this.store.dispatch(new SectionActions.Create({ superSectionId: selected, revision }));
      });
  }

  edit(selected: string, title: string | undefined, text: string | undefined) {
    this.modal
      .open<RevisionDto, SectionFormContext>(
        SectionFormComponent,
        { isEdit: true, initData: { title: title ?? '', text: text ?? '' } },
        { contentClass: SECTION_FORM_CLASS },
      )
      .subscribe((revision) => {
        this.store.dispatch(new SectionActions.Edit({ superSectionId: selected, revision }));
      });
  }

  delete(selected: string, superSectionId: string | undefined) {
    this.modal
      .open<boolean>(ConfirmationModalComponent, { label: 'Do you want to delete this section?' })
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.store.dispatch(new SectionActions.Delete({ id: selected, superSectionId: superSectionId ?? '' }));
      });
  }
}
