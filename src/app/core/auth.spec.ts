import { describe, expect, it } from 'vitest';
import { CurrentUser, isCustomerUser, landingRouteFor, safeReturnTarget } from './auth';

function userWith(permissions: string[]): CurrentUser {
  return {
    userId: 'user-1',
    tenantId: 'tenant-1',
    username: 'sample',
    permissions,
    modules: ['identity', 'commerce', 'academy']
  };
}

describe('customer-aware landing routes', () => {
  it('sends customers with only self-service profile permissions to the account page', () => {
    const customer = userWith(['identity.profile.read', 'identity.profile.update']);
    expect(isCustomerUser(customer)).toBe(true);
    expect(landingRouteFor(customer)).toBe('/account');
  });

  it('sends staff with a management permission to the admin workspace', () => {
    const staff = userWith(['identity.profile.read', 'commerce.read']);
    expect(isCustomerUser(staff)).toBe(false);
    expect(landingRouteFor(staff)).toBe('/admin');
  });

  it('keeps public return targets for customers but blocks admin workspaces', () => {
    const customer = userWith(['identity.profile.read', 'identity.profile.update']);
    expect(safeReturnTarget('/account', customer)).toBe('/account');
    expect(safeReturnTarget('/site/fandoq/courses', customer)).toBe('/site/fandoq/courses');
    expect(safeReturnTarget('/workspace/academy', customer)).toBe('/account');
    expect(safeReturnTarget('/admin', customer)).toBe('/account');
    expect(safeReturnTarget('/register', customer)).toBe('/account');
  });

  it('falls back to the default landing route when no return target is provided', () => {
    expect(safeReturnTarget(null, userWith(['identity.profile.read']))).toBe('/account');
    expect(safeReturnTarget('', userWith(['reporting.read']))).toBe('/admin');
    expect(safeReturnTarget('https://evil.example', userWith(['reporting.read']))).toBe('/admin');
  });
});
