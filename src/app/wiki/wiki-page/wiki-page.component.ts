import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { Observable, take } from 'rxjs';

import { ArticleActions } from '../store/actions/article.actions';
import { EditArticle } from '../store/models/article.model';
import { ArticleState } from '../store/state/article.state';
import { ArticleFormComponent } from './components/article-form/article-form.component';
import { KeycloakProfile } from 'keycloak-js';
import { SessionService } from '../services/session.service';
import { LoginPromptComponent } from '@app/shared/components/login-prompt/login-prompt.component';
import { NavComponent } from '../../shared/components/nav/nav.component';
import { ArticleListComponent } from './components/article-list/article-list.component';
import { BasePageComponent } from '../../shared/components/base-page/base-page.component';
import { AsyncPipe } from '@angular/common';
import { ModalService } from '@app/shared/services/modal.service';

@Component({
    selector: 'app-wiki-page',
    templateUrl: './wiki-page.component.html',
    styleUrls: ['./wiki-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NavComponent, ArticleListComponent, BasePageComponent, AsyncPipe]
})
export class WikiPageComponent implements OnInit {
  private sessionService = inject(SessionService);
  private modal = inject(ModalService);
  private router = inject(Router);
  private store = inject(Store);

  private page = 0;
  isLoggedIn$: Observable<boolean> = this.sessionService.isLoggedIn$;
  profile$: Observable<KeycloakProfile | undefined> = this.sessionService.profile$;

  articles$ = this.store.select(ArticleState.articles);

  ngOnInit(): void {
    this.store.dispatch(new ArticleActions.Get(this.page));
  }

  back() {
    this.router.navigate(['']);
  }

  create() {
    this.isLoggedIn$.pipe(take(1)).subscribe((logged) => {
      if (!logged) {
        this.modal.open(LoginPromptComponent);
        return;
      }
      this.modal
        .open<EditArticle>(ArticleFormComponent)
        .subscribe((res) => {
          this.store.dispatch(new ArticleActions.Create(res));
        });
    });
  }
}
