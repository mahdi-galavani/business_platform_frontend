import {Component, inject, Injectable, input, signal} from '@angular/core';
import {display, label} from '../formatting/labels';
import {DOCUMENT} from '@angular/common';

@Injectable({providedIn:'root'})
export class OperationFeedback {
  private readonly document = inject(DOCUMENT);

  show(message: string, failed = false) {
    const dialog = this.document.createElement('dialog');
    dialog.className = 'operation-result';
    dialog.dir = 'rtl';
    dialog.setAttribute('aria-label', failed ? 'خطا' : 'نتیجه عملیات');
    const title = this.document.createElement('h2');
    title.textContent = failed ? 'عملیات انجام نشد' : 'عملیات انجام شد';
    if (failed) title.className = 'operation-error';
    const detail = this.document.createElement('p');
    detail.textContent = message;
    const confirm = this.document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'primary-btn';
    confirm.textContent = 'تأیید';
    const close = () => {
      if (typeof dialog.close === 'function') {
        try {
          dialog.close();
          return;
        } catch {
          // fall back to removing the dialog when the native dialog API is unavailable
        }
      }
      dialog.remove();
    };
    confirm.onclick = close;
    dialog.oncancel = event => event.preventDefault();
    dialog.onclose = () => dialog.remove();
    dialog.append(title, detail, confirm);
    this.document.body.appendChild(dialog);
    if (typeof dialog.showModal === 'function') {
      try {
        dialog.showModal();
        return;
      } catch {
        // fall back to the open attribute for environments without showModal support
      }
    }
    dialog.setAttribute('open', '');
  }
}

@Component({
  selector: 'app-grid-actions',
  template: `
    <button type="button" class="grid-trigger" #trigger [attr.aria-expanded]="expanded()"
      (click)="toggle(trigger, panel)">عملیات <span aria-hidden="true">⌄</span></button>
    <div #panel class="grid-actions" popover="auto" (toggle)="expanded.set(panel.matches(':popover-open'))"
      (click)="dismiss($event,panel)" (window:resize)="panel.hidePopover()">
      <ng-content/>
      @if (details(); as data) {
        <button type="button" (click)="info.showModal()">مشاهده جزئیات</button>
      }
    </div>
    <dialog #info class="operation-result" aria-label="جزئیات">
      <h2>جزئیات</h2>
      @if (details(); as data) {
        <dl class="details-grid">
          @for (entry of entries(data); track entry[0]) {
            <div><dt>{{ label(entry[0]) }}</dt><dd>{{ display(entry[1]) }}</dd></div>
          }
        </dl>
      }
      <button type="button" class="primary-btn" (click)="info.close()">بستن</button>
    </dialog>
  `
})
export class GridActionsComponent {
  readonly details = input<object>();
  readonly entries = Object.entries;
  readonly label = label;
  readonly display = display;
  readonly expanded = signal(false);

  toggle(trigger: HTMLElement, panel: HTMLElement) {
    if (panel.matches(':popover-open')) return panel.hidePopover();
    panel.showPopover();
    const rect = trigger.getBoundingClientRect();
    panel.style.left = Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8, rect.right - panel.offsetWidth)) + 'px';
    const below = innerHeight - rect.bottom - 10;
    panel.style.top = (below >= panel.offsetHeight ? rect.bottom + 4 : Math.max(8, rect.top - panel.offsetHeight - 4)) + 'px';
    panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({preventScroll:true});
  }

  dismiss(event: MouseEvent, panel: HTMLElement) {
    if (event.target instanceof Element && event.target.closest('button')) panel.hidePopover();
  }
}
