import { Component, inject, ChangeDetectionStrategy, NgZone, DestroyRef, DOCUMENT } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { RouterOutlet } from '@angular/router';
import { HlmToaster } from '@spartan-ng/helm/sonner';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterOutlet, HlmToaster]
})
export class AppComponent {
  constructor() {
    const translate = inject(TranslateService);

    translate.reloadLang('en');
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    translate.use('en');

    this.trackTileSpotlight();
  }

  /** Feeds the pointer position into the hovered .tile as --x/--y for the spotlight effect in tailwind.css. */
  private trackTileSpotlight() {
    const document = inject(DOCUMENT);
    const zone = inject(NgZone);
    let frame = 0;
    let last: PointerEvent | undefined;

    const update = () => {
      frame = 0;
      const tile = (last?.target as Element | null)?.closest?.<HTMLElement>('.tile');
      if (!last || !tile) {
        return;
      }
      const rect = tile.getBoundingClientRect();
      tile.style.setProperty('--x', `${last.clientX - rect.left}px`);
      tile.style.setProperty('--y', `${last.clientY - rect.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return;
      }
      last = event;
      frame ||= requestAnimationFrame(update);
    };

    zone.runOutsideAngular(() => document.addEventListener('pointermove', onMove, { passive: true }));
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    });
  }
}
