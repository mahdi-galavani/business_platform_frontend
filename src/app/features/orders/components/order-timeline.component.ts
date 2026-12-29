import { Component, input } from '@angular/core';
import { OrderTimelineEvent } from '../../../domain/models/commerce.models';
import { formatJalaliValue } from '../../../shared/date/jalali';

@Component({
  selector: 'app-order-timeline',
  template: `
    <div class="ord-timeline">
      <h3>تاریخچه و روند سفارش</h3>
      <ol>
        @for (event of events(); track event.id) {
          <li>
            <span class="ord-timeline-marker" aria-hidden="true"></span>
            <div class="ord-timeline-body">
              <div class="ord-timeline-top">
                <strong>{{ event.title }}</strong>
                <time class="tabular">{{ formatDateTime(event.occurredAt) }}</time>
              </div>
              <p>{{ event.description }}</p>
            </div>
          </li>
        }
      </ol>
    </div>
  `
})
export class OrderTimelineComponent {
  readonly events = input.required<OrderTimelineEvent[]>();

  formatDateTime(iso: string): string {
    return formatJalaliValue(iso, 'datetime');
  }
}
