import { provideStates } from '@ngxs/store';
import { provideMarkdown } from 'ngx-markdown';
import { ArticleState } from 'src/app/wiki/store/state/article.state';
import { SectionState } from 'src/app/wiki/store/state/section.state';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArticleFormComponent } from './article-form.component';

describe('ArticleFormComponent', () => {
  let component: ArticleFormComponent;
  let fixture: ComponentFixture<ArticleFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleFormComponent],
      providers: [provideStates([ArticleState, SectionState]), provideMarkdown()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ArticleFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
