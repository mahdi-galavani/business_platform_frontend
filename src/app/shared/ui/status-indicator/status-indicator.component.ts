import { Component, input } from '@angular/core';

export type StatusTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger';

@Component({
  selector: 'app-status-indicator',
  template: `
    <span class="ui-status" [attr.data-tone]="tone()" [class.is-subtle]="subtle()">
      <span class="ui-status-dot" aria-hidden="true"></span>
      <span>{{ label() }}</span>
    </span>
  `
})
export class StatusIndicatorComponent {
  readonly label = input.required<string>();
  readonly tone = input<StatusTone>('neutral');
  readonly subtle = input<boolean>(false);
}
