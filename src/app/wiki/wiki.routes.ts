import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faAngleDown, faAngleUp, faCircleQuestion, faPen, faPlus, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { provideStates } from '@ngxs/store';
import { provideMarkdown } from 'ngx-markdown';

import { ArticlePageComponent } from './article-page/article-page.component';
import { ArticleState } from './store/state/article.state';
import { SectionState } from './store/state/section.state';
import { WikiPageComponent } from './wiki-page/wiki-page.component';

export const routes: Routes = [
  {
    path: '',
    providers: [
      provideStates([ArticleState, SectionState]),
      provideMarkdown(),
      provideEnvironmentInitializer(() =>
        inject(FaIconLibrary).addIcons(faAngleDown, faAngleUp, faCircleQuestion, faPlus, faTrashCan, faPen),
      ),
    ],
    children: [
      {
        path: '',
        component: WikiPageComponent,
      },
      {
        path: ':id',
        component: ArticlePageComponent,
      },
    ],
  },
];
