import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '../src/lib/password';

describe('mot de passe', () => {
  it('accepte le bon mot de passe et refuse le mauvais', () => {
    const h = hashPassword('secret-long');
    expect(verifyPassword('secret-long', h)).toBe(true);
    expect(verifyPassword('autre', h)).toBe(false);
  });
  it('refuse un hash mal formé', () => { expect(verifyPassword('x', 'nimporte')).toBe(false); });
});
