import { Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';

@Component({
  selector: 'app-empty-state',
  imports: [IconComponent],
  templateUrl: './empty-state.component.html'
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly icon = input<string>('box');
  readonly compact = input<boolean>(false);
}
