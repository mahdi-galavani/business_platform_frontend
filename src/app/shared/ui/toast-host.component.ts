import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-toast-host',
  imports: [IconComponent],
  templateUrl: './toast-host.component.html'
})
export class ToastHostComponent {
  readonly toasts = inject(ToastService);
}
