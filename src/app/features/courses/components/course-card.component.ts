import { Component, input, output } from '@angular/core';
import { FandoghCourse } from '../../../domain/models/commerce.models';

@Component({
  selector: 'app-course-card',
  template: `
    <article class="fd-course-card">
      <div
        class="fd-course-cover"
        [attr.data-tone]="course().coverTone"
        role="button"
        tabindex="0"
        (click)="open.emit(course())"
        (keydown.enter)="open.emit(course())">
        @if (course().image) {
          <img [src]="course().image" [alt]="course().title" referrerpolicy="no-referrer">
          <div class="fd-cover-scrim"></div>
        }
        <div class="fd-cover-overlay">
          <span class="fd-cover-code tabular">{{ course().code }} · {{ course().format }}</span>
          <h3>{{ course().title }}</h3>
        </div>
      </div>

      <div class="fd-course-body">
        <div class="fd-meta-line">
          <span>{{ course().category }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ course().level }}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular">{{ course().hours.toLocaleString('fa-IR') }} ساعت</span>
        </div>

        <p class="fd-product-desc">{{ course().summary }}</p>

        <div class="fd-course-instructor">
          <strong>{{ course().instructor }}</strong>
          <span>شروع: {{ course().nextCohort }}</span>
        </div>

        <div class="fd-product-foot">
          <div class="fd-price-stack tabular">
            @if (course().oldPrice; as old) {
              <del>{{ money(old) }}</del>
            }
            <strong>{{ money(course().price) }} <small>تومان</small></strong>
          </div>
          <button type="button" class="fd-quick-add" (click)="open.emit(course())">
            مشاهده سرفصل
          </button>
        </div>
      </div>
    </article>
  `
})
export class CourseCardComponent {
  readonly course = input.required<FandoghCourse>();
  readonly open = output<FandoghCourse>();

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
