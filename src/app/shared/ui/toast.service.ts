import { Injectable, signal } from '@angular/core';

export type ToastTone = 'info' | 'success' | 'warning';

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly items = signal<ToastItem[]>([]);
  private nextId = 1;

  show(message: string, tone: ToastTone = 'success', durationMs = 3200): void {
    const id = this.nextId++;
    this.items.update(list => [...list.slice(-3), { id, message, tone }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }

  dismiss(id: number): void {
    this.items.update(list => list.filter(x => x.id !== id));
  }
}
