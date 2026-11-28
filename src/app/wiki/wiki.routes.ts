import { Routes } from '@angular/router';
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
