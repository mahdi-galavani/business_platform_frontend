import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-toast-host',
  imports: [IconComponent],
  template: `
    <div class="toast-stack" aria-live="polite" aria-atomic="true">
      @for (toast of toasts.items(); track toast.id) {
        <div class="toast-item" [attr.data-tone]="toast.tone" role="status">
          <span class="toast-text">{{ toast.message }}</span>
          <button type="button" class="toast-close" aria-label="بستن اعلان" (click)="toasts.dismiss(toast.id)">
            <app-icon name="close"/>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastHostComponent {
  readonly toasts = inject(ToastService);
}
