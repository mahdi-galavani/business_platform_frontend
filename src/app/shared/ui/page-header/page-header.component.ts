import { Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';

@Component({
  selector: 'app-page-header',
  imports: [IconComponent],
  templateUrl: './page-header.component.html'
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly kicker = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly compact = input<boolean>(false);
}
