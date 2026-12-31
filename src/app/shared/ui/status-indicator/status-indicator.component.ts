import { Component, input } from '@angular/core';

export type StatusTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger';

@Component({
  selector: 'app-status-indicator',
  templateUrl: './status-indicator.component.html'
})
export class StatusIndicatorComponent {
  readonly label = input.required<string>();
  readonly tone = input<StatusTone>('neutral');
  readonly subtle = input<boolean>(false);
}
