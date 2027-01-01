import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PlatformApi } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { DashboardComponent } from './dashboard.component';

describe('dashboard module menu', () => {
  it('hides disabled modules from dashboard shortcuts and reacts to module changes', async () => {
    const permissions = signal(['commerce.read', 'academy.read']);
    const modules = signal(['tenant', 'commerce']);
    const currentUser = signal({
      userId: 'user-1',
      tenantId: 'tenant-1',
      username: 'admin',
      permissions: permissions(),
      modules: modules()
    });
    const auth = {
      currentUser,
      permissions,
      modules,
      hasPermission: (permission: string) => permissions().includes(permission),
      hasModule: (moduleKey: string) => modules().includes(moduleKey),
      hasAnyPermission: (keys: string[]) => keys.some(key => permissions().includes(key)),
      loadCurrentUser: () => of(currentUser())
    };
    const api = { report: vi.fn(() => of({ from: '', to: '', timeZone: 'UTC' })) };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        { provide: PlatformApi, useValue: api },
        { provide: AuthSession, useValue: auth }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    const cardKeys = () => fixture.componentInstance.cards().map(card => card.key);
    const shortcutLabels = () => Array.from(
      fixture.nativeElement.querySelectorAll('.shortcut strong') as NodeListOf<HTMLElement>
    ).map(element => element.textContent ?? '');
    expect(cardKeys()).toContain('commerce');
    expect(cardKeys()).not.toContain('academy');
    expect(shortcutLabels()).toContain('فروش و فروشگاه');
    expect(shortcutLabels()).not.toContain('آکادمی');
    expect(api.report).not.toHaveBeenCalled();

    modules.set(['tenant', 'commerce', 'academy']);
    currentUser.set({ ...currentUser(), modules: modules() });
    fixture.detectChanges();
    expect(cardKeys()).toContain('academy');
    expect(shortcutLabels()).toContain('آکادمی');
  });
});
