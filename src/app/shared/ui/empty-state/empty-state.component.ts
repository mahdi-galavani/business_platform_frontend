import { Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';

@Component({
  selector: 'app-empty-state',
  imports: [IconComponent],
  template: `
    <div class="ui-empty-state" [class.is-compact]="compact()" role="status" aria-live="polite">
      @if (icon()) {
        <span class="ui-empty-icon" aria-hidden="true">
          <app-icon [name]="icon()!" />
        </span>
      }
      <h3 class="ui-empty-title">{{ title() }}</h3>
      @if (description()) {
        <p class="ui-empty-desc">{{ description() }}</p>
      }
      <div class="ui-empty-actions">
        <ng-content />
      </div>
    </div>
  `
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly icon = input<string>('box');
  readonly compact = input<boolean>(false);
}
