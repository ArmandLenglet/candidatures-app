import { franceTravail } from './france-travail';
import { adzuna } from './adzuna';
import type { JobSourceConnector } from './types';

/** Pour ajouter une source autorisee (API ouverte, flux), implementer JobSourceConnector et l'ajouter ici. */
export const connectors: JobSourceConnector[] = [franceTravail, adzuna];

export function connectorStatus() {
  return connectors.map(c => ({ id: c.id, label: c.label, configured: c.isConfigured(), requiredEnv: c.requiredEnv }));
}
