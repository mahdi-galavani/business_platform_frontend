import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { IconComponent } from '../../shared/ui/icon.component';
import { MarkdownComponent } from '../../shared/ui/markdown.component';
import { SiteConfigService } from '../../domain/site.config';
import { display } from '../../shared/formatting/labels';

@Component({
  imports: [GridActionsComponent, FormsModule, RouterLink, IconComponent, MarkdownComponent],
  templateUrl: './learning-room.component.html'
})
export class LearningRoomComponent {
  private readonly feedback = inject(OperationFeedback);
  classId = input.required<string>();
  enrollmentId = input<string>();
  customer = input(false);
  private api = inject(PlatformApi);
  readonly siteConfig = inject(SiteConfigService);
  data = signal<Row | null>(null);
  report = signal<Row | null>(null);
  error = signal('');
  message = signal('');
  busy = signal(false);
  selected = signal<Row | null>(null);
  assignment = signal<Row | null>(null);
  answer = '';
  display = display;
  private request = 0;
  constructor() {
    effect(() => {
      this.classId(); this.enrollmentId(); this.customer();
      untracked(() => { this.selected.set(null); this.assignment.set(null); this.message.set(''); this.load(); });
    });
  }
  list(key: string): Row[] {
    const value = this.data()?.[key];
    return Array.isArray(value) ? value as Row[] : [];
  }
  load() {
    const request = ++this.request;
    const cls = encodeURIComponent(this.classId()), enrollment = this.enrollmentId();
    const path = this.customer() && enrollment
      ? '/portal/academy/classes/' + cls + '/enrollments/' + encodeURIComponent(enrollment) + '/learning'
      : '/lms/workspace/classes/' + cls + (enrollment ? '/enrollments/' + encodeURIComponent(enrollment) : '');
    this.busy.set(true); this.error.set(''); this.data.set(null); this.report.set(null);
    this.api.get<Row>(path).subscribe({
      next: data => { if (request === this.request) { this.data.set(data); this.busy.set(false); } },
      error: e => { if (request === this.request) { this.feedback.show(errorMessage(e), true); this.busy.set(false); } }
    });
    if (enrollment) this.api.get<Row>(this.customer()
      ? '/portal/academy/classes/' + cls + '/enrollments/' + encodeURIComponent(enrollment) + '/report'
      : '/lms/assessment/classes/' + cls + '/enrollments/' + encodeURIComponent(enrollment) + '/report')
      .subscribe({ next: r => { if (request === this.request) this.report.set(r); }, error: () => {} });
  }
  complete(lesson: Row) {
    const enrollment = this.enrollmentId();
    if (!enrollment || this.busy()) return;
    this.send((this.customer() ? '/portal/academy' : '/lms') + '/classes/' + encodeURIComponent(this.classId()) + '/enrollments/' + encodeURIComponent(enrollment)
      + '/lessons/' + encodeURIComponent(String(lesson['id'])) + '/complete');
  }
  startAssignment(row: Row) { this.assignment.set(row); this.answer = ''; this.error.set(''); }
  submitAssignment() {
    const enrollment = this.enrollmentId(), assignment = this.assignment();
    if (!enrollment || !assignment || !this.answer.trim() || this.busy()) return;
    this.send((this.customer() ? '/portal/academy/classes/' : '/lms/assessment/classes/') + encodeURIComponent(this.classId()) + '/enrollments/' + encodeURIComponent(enrollment)
      + '/assignments/' + encodeURIComponent(String(assignment['id'])) + '/submissions', { body: this.answer });
  }
  private send(path: string, body?: unknown) {
    this.busy.set(true); this.error.set('');
    this.api.send('POST', path, body).subscribe({
      next: () => { this.feedback.show('عملیات ثبت شد.'); this.assignment.set(null); this.answer = ''; this.load(); },
      error: e => { this.error.set(errorMessage(e)); this.busy.set(false); }
    });
  }
}
