import { Component, computed, input } from '@angular/core';

export type SkeletonVariant = 'line' | 'title' | 'card' | 'row' | 'avatar';

@Component({
  selector: 'app-skeleton',
  templateUrl: './skeleton.component.html'
})
export class SkeletonComponent {
  readonly variant = input<SkeletonVariant>('line');
  readonly count = input<number>(1);
  readonly width = input<string | null>(null);
  readonly height = input<string | null>(null);

  protected readonly items = computed(() =>
    Array.from({ length: Math.max(1, this.count()) }, (_, index) => index)
  );
}
