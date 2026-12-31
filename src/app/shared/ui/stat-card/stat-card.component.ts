import { Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';

export type StatTone = 'default' | 'accent' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'app-stat-card',
  imports: [IconComponent],
  templateUrl: './stat-card.component.html'
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly tone = input<StatTone>('default');
}
