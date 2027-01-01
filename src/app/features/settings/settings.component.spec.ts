import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PlatformApi } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { SettingsComponent } from './settings.component';

describe('business modules settings tab', () => {
  it('loads modules for a direct /settings/modules visit and refreshes session after toggle', async () => {
    const auth = {
      hasAnyPermission: (keys: string[]) => keys.includes('tenant.module.manage'),
      hasPermission: (key: string) => key === 'tenant.module.manage',
      loadCurrentUser: vi.fn(() => of({}))
    };
    const api = {
      get: vi.fn((path: string) => path === '/modules'
        ? of([{ key: 'commerce', contractVersion: '1', status: 'ACTIVE', description: 'Store', enabled: true, core: false }])
        : of({})),
      send: vi.fn(() => of(null))
    };

    await TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        provideRouter([]),
        { provide: PlatformApi, useValue: api },
        { provide: AuthSession, useValue: auth }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(SettingsComponent);
    fixture.componentRef.setInput('tab', 'modules');
    fixture.detectChanges();

    expect(api.get).toHaveBeenCalledWith('/modules');
    const component = fixture.componentInstance;
    expect(component.modules().length).toBe(1);
    expect(component.canToggleModule(component.modules()[0])).toBe(true);

    component.toggleModule(component.modules()[0]);
    expect(api.send).toHaveBeenCalledWith('PUT', '/modules/commerce', { enabled: false });
    expect(auth.loadCurrentUser).toHaveBeenCalledWith(true);
    expect(component.modules()[0]['enabled']).toBe(false);
  });
});
