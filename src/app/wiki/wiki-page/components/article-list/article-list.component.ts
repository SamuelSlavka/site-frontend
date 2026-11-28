import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationModalComponent } from '@app/shared/components/confirmation-modal/confirmation-modal.component';
import { ArticleActions } from '@app/wiki/store/actions/article.actions';
import { ArticleListItem, CreateArticle } from '@app/wiki/store/models/article.model';
import { ArticleState } from '@app/wiki/store/state/article.state';
import { Store } from '@ngxs/store';
import { filter } from 'rxjs';

import { ModalService } from '@app/shared/services/modal.service';
import { ArticleFormComponent, ArticleFormContext } from '../article-form/article-form.component';
import { PlaceholderComponent } from '../../../../shared/components/placeholder/placeholder.component';
import { HasAccessDirective } from '../../../../shared/directives/has-access.directive';
import { ActionItemComponent } from '../../../../shared/components/action-item/action-item.component';
import { TranslateModule } from '@ngx-translate/core';
import { AsyncPipe } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucideChevronRight } from '@ng-icons/lucide';

/** Theme chart colors (tailwind.css) cycled per article so each one keeps a stable color. */
const DOT_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

@Component({
    selector: 'app-article-list',
    templateUrl: './article-list.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PlaceholderComponent, HasAccessDirective, ActionItemComponent, TranslateModule, AsyncPipe, NgIcon],
    providers: [provideIcons({ lucideBookOpen, lucideChevronRight })],
})
export class ArticleListComponent {
  private router = inject(Router);
  private store = inject(Store);
  private modal = inject(ModalService);

  @Input() articles!: ArticleListItem[];
  loading$ = this.store.select(ArticleState.loading);

  dotColor(article: ArticleListItem): string {
    let hash = 0;
    for (const char of article.id ?? article.title) {
      hash = (hash * 31 + char.charCodeAt(0)) | 0;
    }
    return DOT_COLORS[Math.abs(hash) % DOT_COLORS.length];
  }

  viewArticle(article: ArticleListItem) {
    this.router.navigate([
      `wiki/${article.section}`,
      { title: article.title, isPubliclyEditable: article.isPubliclyEditable },
    ]);
  }

  edit(article: ArticleListItem) {
    this.modal
      .open<CreateArticle, ArticleFormContext>(ArticleFormComponent, {
        isEdit: true,
        initData: {
          title: article.title,
          isPrivate: article.isPrivate,
          isPubliclyEditable: article.isPubliclyEditable,
        },
      })
      .subscribe((res) => {
        this.store.dispatch(new ArticleActions.Edit(res, article.id));
      });
  }

  stopPropagation(event$: Event) {
    event$.stopPropagation();
  }

  delete(article: ArticleListItem) {
    this.modal
      .open<boolean>(ConfirmationModalComponent, { label: 'Do you want to delete this article?' })
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.store.dispatch(new ArticleActions.Delete(article.id));
      });
  }

  dropdown(event: Event) {
    event.stopPropagation();
  }
}
