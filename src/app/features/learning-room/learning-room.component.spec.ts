import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PlatformApi } from '../../core/api';
import { LearningRoomComponent } from './learning-room.component';

describe('learning room', () => {
  it('loads the enrollment and submits lesson progress and assignment answers', async () => {
    const api = {
      get: vi.fn((path: string) => of(path.includes('/report')
        ? { eligible: false } : { title: 'دوره', status: 'ENROLLED', lessons: [], assignments: [] })),
      send: vi.fn(() => of(null))
    };
    await TestBed.configureTestingModule({
      imports: [LearningRoomComponent], providers: [provideRouter([]), { provide: PlatformApi, useValue: api }]
    }).compileComponents();
    const fixture = TestBed.createComponent(LearningRoomComponent);
    fixture.componentRef.setInput('classId', 'class-1');
    fixture.componentRef.setInput('enrollmentId', 'enrollment-1');
    fixture.detectChanges();
    expect(api.get).toHaveBeenCalledWith('/lms/workspace/classes/class-1/enrollments/enrollment-1');
    const component = fixture.componentInstance;
    component.complete({ id: 'lesson-1' });
    expect(api.send).toHaveBeenCalledWith('POST', '/lms/classes/class-1/enrollments/enrollment-1/lessons/lesson-1/complete', undefined);
    component.startAssignment({ id: 'assignment-1' });
    component.answer = 'پاسخ';
    component.submitAssignment();
    expect(api.send).toHaveBeenCalledWith('POST',
      '/lms/assessment/classes/class-1/enrollments/enrollment-1/assignments/assignment-1/submissions', { body: 'پاسخ' });
  });
});
