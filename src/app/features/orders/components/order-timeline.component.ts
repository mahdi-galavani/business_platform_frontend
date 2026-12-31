import { Component, input } from '@angular/core';
import { OrderTimelineEvent } from '../../../domain/models/commerce.models';
import { formatJalaliValue } from '../../../shared/date/jalali';

@Component({
  selector: 'app-order-timeline',
  templateUrl: './order-timeline.component.html'
})
export class OrderTimelineComponent {
  readonly events = input.required<OrderTimelineEvent[]>();

  formatDateTime(iso: string): string {
    return formatJalaliValue(iso, 'datetime');
  }
}
