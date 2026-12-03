import { describe, it, expect } from 'vitest';
import { followUpStatus } from '../src/lib/followups';

const now = new Date('2026-12-03T10:00:00');
describe('statut des relances', () => {
  it('retard si la date est passée', () => { expect(followUpStatus(new Date('2026-12-01'), now)).toBe('retard'); });
  it('aujourd\'hui', () => { expect(followUpStatus(new Date('2026-12-03T20:00:00'), now)).toBe('aujourdhui'); });
  it('à venir', () => { expect(followUpStatus(new Date('2026-12-10'), now)).toBe('a_venir'); });
  it('aucune si pas de date', () => { expect(followUpStatus(null, now)).toBe('aucune'); });
});
