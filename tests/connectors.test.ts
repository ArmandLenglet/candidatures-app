import { describe, it, expect } from 'vitest';
import { connectors, connectorStatus } from '../src/lib/connectors';

describe('connecteurs', () => {
  it('sont désactivés sans variables d\'environnement', () => {
    delete process.env.FRANCE_TRAVAIL_CLIENT_ID; delete process.env.ADZUNA_APP_ID;
    expect(connectors.every(c => !c.isConfigured())).toBe(true);
    expect(connectorStatus().every(c => c.requiredEnv.length > 0)).toBe(true);
  });
});
