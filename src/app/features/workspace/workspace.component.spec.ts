import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PlatformApi } from '../../core/api';
import { WorkspaceComponent } from './workspace.component';

describe('business workspace', () => {
  it('loads a resource and submits a product form', async () => {
    const api = {
      get: vi.fn(() => of([{ id: 'product-1', sku: 'P-1', name: 'کالا', price: 10 }])),
      send: vi.fn(() => of({ id: 'product-2' }))
    };
    await TestBed.configureTestingModule({
      imports: [WorkspaceComponent],
      providers: [provideRouter([]), { provide: PlatformApi, useValue: api }]
    }).compileComponents();
    const fixture = TestBed.createComponent(WorkspaceComponent);
    fixture.componentRef.setInput('section', 'inventory');
    fixture.detectChanges();
    expect(api.get).toHaveBeenCalledWith('/commerce/products');
    expect(fixture.nativeElement.textContent).toContain('کالا');
    const component = fixture.componentInstance;
    component.open(component.topActions(component.resource())[0]);
    component.values['sku'] = 'P-2';
    component.values['name'] = 'کالای دوم';
    component.values['unit'] = 'عدد';
    component.submit();
    expect(api.send).toHaveBeenCalledWith('POST', '/commerce/products', expect.objectContaining({
      sku: 'P-2', name: 'کالای دوم', unit: 'عدد', currency: 'IRR'
    }));
    expect(component.action()).toBeNull();
  });

  it('waits for a parent identifier before loading child resources', async () => {
    const api = { get: vi.fn(() => of([])) };
    await TestBed.configureTestingModule({
      imports: [WorkspaceComponent], providers: [provideRouter([]), { provide: PlatformApi, useValue: api }]
    }).compileComponents();
    const fixture = TestBed.createComponent(WorkspaceComponent);
    fixture.componentRef.setInput('section', 'learning');
    fixture.detectChanges();
    expect(api.get).not.toHaveBeenCalled();
    fixture.componentInstance.parent.set('course-id');
    fixture.componentInstance.load();
    expect(api.get).toHaveBeenCalledWith('/lms/chapters/course-id');
  });
});
