import { Component, input, output } from '@angular/core';
import { FandoghCourse } from '../../../domain/models/commerce.models';

@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.component.html'
})
export class CourseCardComponent {
  readonly course = input.required<FandoghCourse>();
  readonly open = output<FandoghCourse>();

  money(value: number): string {
    return value.toLocaleString('fa-IR');
  }
}
