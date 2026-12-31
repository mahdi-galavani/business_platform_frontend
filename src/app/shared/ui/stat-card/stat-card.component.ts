import { Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';

export type StatTone = 'default' | 'accent' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'app-stat-card',
  imports: [IconComponent],
  template: `
    <article class="ui-stat-card" [attr.data-tone]="tone()">
      <div class="ui-stat-top">
        <span class="ui-stat-label">{{ label() }}</span>
        @if (icon()) {
          <span class="ui-stat-icon" aria-hidden="true">
            <app-icon [name]="icon()!" />
          </span>
        }
      </div>
      <strong class="ui-stat-value tabular">{{ value() }}</strong>
      @if (hint()) {
        <span class="ui-stat-hint">{{ hint() }}</span>
      }
    </article>
  `
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly tone = input<StatTone>('default');
}
