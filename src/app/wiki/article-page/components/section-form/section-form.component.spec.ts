import { provideStates } from '@ngxs/store';
import { provideMarkdown } from 'ngx-markdown';
import { ArticleState } from 'src/app/wiki/store/state/article.state';
import { SectionState } from 'src/app/wiki/store/state/section.state';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionFormComponent } from './section-form.component';

describe('SectionFormComponent', () => {
  let component: SectionFormComponent;
  let fixture: ComponentFixture<SectionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionFormComponent],
      providers: [provideStates([ArticleState, SectionState]), provideMarkdown()],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SectionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
