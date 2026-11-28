import { ChangeDetectionStrategy, Component, Input, OnInit, inject } from '@angular/core';
import { ConfirmationModalComponent } from '@app/shared/components/confirmation-modal/confirmation-modal.component';
import { LoginPromptComponent } from '@app/shared/components/login-prompt/login-prompt.component';
import { SessionService } from '@app/wiki/services/session.service';
import { SectionActions } from '@app/wiki/store/actions/section.actions';
import { RevisionDto } from '@app/wiki/store/models/revision.model';
import { SectionDto } from '@app/wiki/store/models/section.model';
import { SectionState } from '@app/wiki/store/state/section.state';
import { Store } from '@ngxs/store';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { BehaviorSubject, filter, map, Observable } from 'rxjs';

import { SectionFormComponent } from '../section-form/section-form.component';
import { NgClass, AsyncPipe } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { CollapseDirective } from 'ngx-bootstrap/collapse';
import { RevisionComponent } from '../revision/revision.component';
import { SectionActionsComponent } from '../section-actions/section-actions.component';
import { HasAccessDirective } from '../../../../shared/directives/has-access.directive';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-section',
    templateUrl: './section.component.html',
    styleUrls: ['./section.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgClass, FaIconComponent, CollapseDirective, RevisionComponent, SectionActionsComponent, HasAccessDirective, TranslateModule, AsyncPipe]
})
export class SectionComponent implements OnInit {
  private sessionService = inject(SessionService);
  private store = inject(Store);
  private modalService = inject(BsModalService);

  isCollapsed = false;
  bsModalRef?: BsModalRef;

  @Input() selected!: string;
  @Input() isPublic = false;
  sections$!: Observable<Record<string, SectionDto>>;

  selected$!: Observable<SectionDto | null>;
  isLoggedIn$: Observable<boolean> = this.sessionService.isLoggedIn$;
  showActions$: BehaviorSubject<boolean> = this.sessionService.showActions$;
  ngOnInit(): void {
    this.sections$ = this.store.select(SectionState.selectSections);
    this.selected$ = this.sections$.pipe(map((sections) => sections[this.selected]));
  }

  add(selected: string, isLoggedIn: boolean | null) {
    if (isLoggedIn) {
      this.bsModalRef = this.modalService.show(SectionFormComponent, { class: 'modal-lg' });
      this.bsModalRef.content.onClose.subscribe((revision: RevisionDto) => {
        this.store.dispatch(new SectionActions.Create({ superSectionId: selected, revision }));
      });
    } else {
      this.bsModalRef = this.modalService.show(LoginPromptComponent);
    }
  }

  edit(selected: string, title: string | undefined, text: string | undefined) {
    this.bsModalRef = this.modalService.show(SectionFormComponent, {
      class: 'modal-lg',
      initialState: { isEdit: true, initData: { title: title ?? '', text: text ?? '' } },
    });

    this.bsModalRef.content.onClose.subscribe((revision: RevisionDto) => {
      this.store.dispatch(new SectionActions.Edit({ superSectionId: selected, revision }));
    });
  }

  delete(selected: string, superSectionId: string | undefined) {
    this.bsModalRef = this.modalService.show(ConfirmationModalComponent, {
      initialState: { label: 'Do you want to delete this section?' },
    });
    this.bsModalRef.content.onClose.pipe(filter((res: boolean) => res)).subscribe(() => {
      this.store.dispatch(new SectionActions.Delete({ id: selected, superSectionId: superSectionId ?? '' }));
    });
  }

  collapse() {
    this.isCollapsed = !this.isCollapsed;
  }
}
