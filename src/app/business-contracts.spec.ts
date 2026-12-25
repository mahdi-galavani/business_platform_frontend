import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';

describe('business form contracts', () => {
  it('uses payment directions accepted by the finance API', () => {
    const form = catalog['finance'].resources.find(r => r.path === '/finance/payments')?.actions
      ?.find(a => a.path === '/finance/payments');
    expect(form?.fields.find(f => f.key === 'direction')?.options).toEqual(['IN', 'OUT']);
    expect(form?.fields.find(f => f.key === 'requestId')?.generated).toBe(true);
  });

  it('does not generate a purchase request identifier for an order', () => {
    const form = catalog['purchasing'].resources.find(r => r.path === '/purchasing/orders')?.actions
      ?.find(a => a.path === '/purchasing/orders');
    const request = form?.fields.find(f => f.key === 'requestId');
    expect(request?.optional).toBe(true);
    expect(request?.generated).not.toBe(true);
  });

  it('keeps related resource links within the catalog', async () => {
    const { relatedPaths } = await import('./catalog');
    const paths = Object.values(catalog).flatMap(s => s.resources.map(r => r.path));
    for (const [source, targets] of Object.entries(relatedPaths)) {
      expect(paths).toContain(source);
      for (const target of targets) expect(paths).toContain(target);
    }
  });
});
