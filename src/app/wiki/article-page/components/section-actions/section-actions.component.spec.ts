import { provideStates } from '@ngxs/store';
import { provideMarkdown } from 'ngx-markdown';
import { ArticleState } from 'src/app/wiki/store/state/article.state';
import { SectionState } from 'src/app/wiki/store/state/section.state';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionActionsComponent } from './section-actions.component';

describe('SectionActionsComponent', () => {
  let component: SectionActionsComponent;
  let fixture: ComponentFixture<SectionActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionActionsComponent],
      providers: [provideStates([ArticleState, SectionState]), provideMarkdown()],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SectionActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
