import { Injectable, Type, inject } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { filter, Observable } from 'rxjs';

export interface ModalOptions {
  /** Extra classes for the dialog panel, e.g. `sm:max-w-3xl` for a wide form. */
  contentClass?: string;
  showCloseButton?: boolean;
}

/** Opens components in a spartan dialog. Inside the dialog component, use `injectModal()`. */
@Injectable({ providedIn: 'root' })
export class ModalService {
  private dialog = inject(HlmDialogService);

  /**
   * Emits the value passed to `close(result)` when the dialog closes, then completes.
   * Emits nothing if the dialog is dismissed or closed without a result.
   */
  open<TResult, TContext extends object = object>(
    component: Type<unknown>,
    context?: TContext,
    options: ModalOptions = {},
  ): Observable<TResult> {
    return this.dialog.open<TResult, TContext>(component, {
      context,
      contentClass: options.contentClass,
      showCloseButton: options.showCloseButton ?? false,
    }).closed$.pipe(filter((result): result is TResult => result !== undefined && result !== null));
  }
}

/** For components opened with `ModalService`: the context they were opened with and a `close()` function. */
export function injectModal<TContext extends object = object, TResult = unknown>() {
  const ref = inject<BrnDialogRef<TResult>>(BrnDialogRef);
  const context: Partial<TContext> = injectBrnDialogContext<TContext>({ optional: true }) ?? {};
  return {
    context,
    close: (result?: TResult) => ref.close(result),
  };
}
