import { describe, expect, it } from 'vitest';
import { loadPrivate } from '../scripts/lib/private-contact.ts';

describe('loadPrivate', () => {
  it('reads the phone', () => {
    expect(loadPrivate('tests/fixtures/contact.yaml')).toEqual({ phone: '+55 11 90000-1234' });
  });

  it('returns null for a missing file', () => {
    expect(loadPrivate('tests/fixtures/nao-existe.yaml')).toBeNull();
  });

  it('rejects unknown keys', () => {
    expect(() => loadPrivate('tests/fixtures/contact.bad.yaml')).toThrow(/fone/);
  });
});
