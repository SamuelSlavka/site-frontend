import { provideStates } from '@ngxs/store';
import { provideMarkdown } from 'ngx-markdown';
import { ArticleState } from 'src/app/wiki/store/state/article.state';
import { SectionState } from 'src/app/wiki/store/state/section.state';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArticleListComponent } from './article-list.component';

describe('ArticleListComponent', () => {
  let component: ArticleListComponent;
  let fixture: ComponentFixture<ArticleListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleListComponent],
      providers: [provideStates([ArticleState, SectionState]), provideMarkdown()],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ArticleListComponent);
    component = fixture.componentInstance;
    component.articles = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
