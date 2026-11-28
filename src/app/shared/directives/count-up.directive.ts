import { Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy, inject } from '@angular/core';

/**
 * Renders a number into the host element and animates it from the previous value (0 on first render).
 * Skips the animation when the user prefers reduced motion.
 */
@Directive({
  selector: '[appCountUp]',
})
export class CountUpDirective implements OnChanges, OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  private zone = inject(NgZone);

  @Input({ required: true }) appCountUp!: number | null | undefined;
  /** Maximum fraction digits, like the `1.0-N` DecimalPipe format. */
  @Input() countUpDigits = 1;
  @Input() countUpDuration = 900;

  private current = 0;
  private frame?: number;

  ngOnChanges(): void {
    const target = Number(this.appCountUp);
    if (!Number.isFinite(target)) {
      this.el.nativeElement.textContent = '';
      return;
    }

    const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: this.countUpDigits });
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.cancel();

    if (reduced || typeof requestAnimationFrame !== 'function') {
      this.current = target;
      this.el.nativeElement.textContent = format.format(target);
      return;
    }

    const from = this.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / this.countUpDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.current = from + (target - from) * eased;
      this.el.nativeElement.textContent = format.format(this.current);
      this.frame = t < 1 ? requestAnimationFrame(tick) : undefined;
    };
    this.zone.runOutsideAngular(() => (this.frame = requestAnimationFrame(tick)));
  }

  ngOnDestroy(): void {
    this.cancel();
  }

  private cancel() {
    if (this.frame !== undefined) {
      cancelAnimationFrame(this.frame);
      this.frame = undefined;
    }
  }
}
