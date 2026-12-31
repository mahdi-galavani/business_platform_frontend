import { Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';

@Component({
  selector: 'app-page-header',
  imports: [IconComponent],
  template: `
    <header class="ui-page-header" [class.is-compact]="compact()">
      <div class="ui-page-header-copy">
        @if (kicker()) {
          <span class="ui-page-kicker">{{ kicker() }}</span>
        }
        <div class="ui-page-title-row">
          @if (icon()) {
            <span class="ui-page-icon" aria-hidden="true">
              <app-icon [name]="icon()!" />
            </span>
          }
          <h1 class="ui-page-title">{{ title() }}</h1>
        </div>
        @if (description()) {
          <p class="ui-page-desc">{{ description() }}</p>
        }
      </div>
      <div class="ui-page-actions">
        <ng-content select="[actions]" />
      </div>
    </header>
  `
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly kicker = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly compact = input<boolean>(false);
}
