import { SITE_CONFIG, SiteConfigService, resolveNavRouterLink } from './site.config';

describe('SiteConfigService & navigation helpers', () => {
  it('resolves site paths, fragments, app routes, and external links accurately', () => {
    expect(resolveNavRouterLink('fandoq', { id: 'h', label: 'خانه', sitePath: '' })).toEqual([
      '/site',
      'fandoq'
    ]);
    expect(resolveNavRouterLink('fandoq', { id: 's', label: 'فروشگاه', sitePath: 'shop' })).toEqual([
      '/site',
      'fandoq',
      'shop'
    ]);
    expect(resolveNavRouterLink('fandoq', { id: 'a', label: 'حساب', appRoute: '/account' })).toEqual([
      '/account'
    ]);
    expect(
      resolveNavRouterLink('fandoq', { id: 'x', label: 'بیرونی', externalUrl: 'https://example.com' })
    ).toBeNull();
  });

  it('filters only enabled social links with valid URLs', () => {
    const service = new SiteConfigService();
    const active = service.activeSocials();
    expect(active.length).toBeGreaterThan(0);
    expect(active.every(item => item.enabled && item.url.startsWith('http'))).toBe(true);
  });

  it('supports runtime white-label patching without losing sibling fields', () => {
    const service = new SiteConfigService();
    service.patchConfig({
      brand: {
        ...SITE_CONFIG.brand,
        name: 'کارگاه نمونه',
        shortMark: 'ک'
      },
      contact: {
        ...SITE_CONFIG.contact,
        phone: '۰۲۱-۸۸۰۰۹۹۰۰'
      }
    });

    expect(service.brand().name).toBe('کارگاه نمونه');
    expect(service.brand().shortMark).toBe('ک');
    expect(service.contact().phone).toBe('۰۲۱-۸۸۰۰۹۹۰۰');
    expect(service.contact().email).toBe(SITE_CONFIG.contact.email);
    expect(service.header().navItems.length).toBe(SITE_CONFIG.header.navItems.length);
  });
});
