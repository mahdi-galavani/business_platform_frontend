import { describe, expect, it } from 'vitest';
import { MODULE_LABELS } from '../core/access-labels';
import { NAV_MODULE_KEYS, groups, linkFor, visibleGroups } from './navigation';

describe('navigation module contract', () => {
  it('references only module keys registered in the shared backend registry', () => {
    const referenced = new Set(
      groups.flatMap(group => group.items.flatMap(item => item.modules ?? []))
    );
    expect([...referenced].sort()).toEqual([...NAV_MODULE_KEYS].sort());
    for (const key of referenced) {
      expect(MODULE_LABELS[key], `missing label for module ${key}`).toBeTruthy();
    }
  });

  it('shows a menu item only when both permission and module are active', () => {
    const permissions = [
      'commerce.read', 'reporting.read', 'inventory.read',
      'tenant.module.manage', 'tenant.access.manage'
    ];
    const withoutReporting = visibleGroups(permissions, ['tenant', 'commerce', 'inventory'])
      .flatMap(group => group.items.map(item => item.key));
    expect(withoutReporting).toContain('commerce');
    expect(withoutReporting).toContain('inventory');
    expect(withoutReporting).toContain('settings');
    expect(withoutReporting).not.toContain('reports');

    const withReporting = visibleGroups(permissions, ['tenant', 'commerce', 'inventory', 'reporting'])
      .flatMap(group => group.items.map(item => item.key));
    expect(withReporting).toContain('reports');
  });

  it('routes settings and management shortcuts to their dedicated pages', () => {
    expect(linkFor('settings')).toBe('/settings');
    expect(linkFor('users')).toBe('/users');
    expect(linkFor('access')).toBe('/access');
    expect(linkFor('imports')).toBe('/imports');
    expect(linkFor('commerce')).toBe('/workspace/commerce');
  });
});
