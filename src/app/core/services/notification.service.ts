import { Injectable } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';

/** User-facing toast messages. Rendered by `<hlm-toaster>` in AppComponent. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  success(message: string) {
    toast.success(message);
  }

  error(message: string) {
    toast.error(message);
  }
}
