import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { groups, linkFor } from '../layout/navigation';

describe('workspace catalog', () => {
  it('provides a destination for each business navigation item', () => {
    for (const item of groups.flatMap(g => g.items)) {
      expect(linkFor(item.key)).toMatch(/^\//);
      if (!['', 'imports', 'settings', 'reports', 'users'].includes(item.key)) expect(catalog[item.key]).toBeDefined();
    }
  });

  it('gates the user management menu behind tenant.access.manage', () => {
    const item = groups.flatMap(g => g.items).find(x => x.key === 'users');
    expect(item?.permission).toBe('tenant.access.manage');
    expect(linkFor('users')).toBe('/users');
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
