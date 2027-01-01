import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { canSeeItem, groups, linkFor } from '../layout/navigation';

describe('workspace catalog', () => {
  it('provides a destination for each business navigation item', () => {
    for (const item of groups.flatMap(g => g.items)) {
      expect(linkFor(item.key)).toMatch(/^\//);
      if (!['', 'imports', 'settings', 'reports', 'users', 'access'].includes(item.key)) expect(catalog[item.key]).toBeDefined();
    }
  });

  it('gates the user management menu behind tenant.access.manage', () => {
    const item = groups.flatMap(g => g.items).find(x => x.key === 'users');
    expect(item?.permission).toBe('tenant.access.manage');
    expect(linkFor('users')).toBe('/users');
  });

  it('gates each business menu behind both a matching permission and an enabled module', () => {
    const item = groups.flatMap(g => g.items).find(x => x.key === 'commerce');
    expect(item).toBeDefined();
    expect(canSeeItem(item!, ['commerce.read'], ['commerce'])).toBe(true);
    expect(canSeeItem(item!, ['commerce.read'], [])).toBe(false);
    expect(canSeeItem(item!, [], ['commerce'])).toBe(false);
    expect(canSeeItem(item!, ['academy.read'], ['academy'])).toBe(false);
  });

  it('shows access management only with tenant.access.manage and exposes its link', () => {
    const item = groups.flatMap(g => g.items).find(x => x.key === 'access');
    expect(item?.permission).toBe('tenant.access.manage');
    expect(linkFor('access')).toBe('/access');
    expect(canSeeItem(item!, [], [])).toBe(false);
    expect(canSeeItem(item!, ['tenant.access.manage'], [])).toBe(false);
    expect(canSeeItem(item!, ['tenant.access.manage'], ['tenant'])).toBe(true);
    expect(item?.modules).toEqual(['tenant']);
  });

  it('declares every path parameter used by a workspace action', () => {
    for (const section of Object.values(catalog)) {
      for (const resource of section.resources) {
        for (const action of resource.actions ?? []) {
          for (const match of action.path.matchAll(/\{([^}]+)\}/g)) {
            const key = match[1];
            const declared = key === 'id' && action.row || key === 'parent' && resource.parent
              || action.fields.some(field => field.path && field.key === key);
            expect(Boolean(declared), section.title + ' / ' + action.label + ' / ' + key).toBe(true);
          }
        }
      }
    }
  });
});
