import type { JobSourceConnector, SearchParams, JobResult } from './types';

const TOKEN_URL = 'https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire';
const API = 'https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search';

const CONTRACTS: Record<string, string> = { CDI: 'CDI', CDD: 'CDD', Interim: 'MIS', Stage: 'CCE', Alternance: 'E2' };

export const franceTravail: JobSourceConnector = {
  id: 'france-travail', label: 'France Travail (API officielle)',
  requiredEnv: ['FRANCE_TRAVAIL_CLIENT_ID', 'FRANCE_TRAVAIL_CLIENT_SECRET'],
  isConfigured: () => Boolean(process.env.FRANCE_TRAVAIL_CLIENT_ID && process.env.FRANCE_TRAVAIL_CLIENT_SECRET),
  async search(p: SearchParams): Promise<JobResult[]> {
    const tok = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: process.env.FRANCE_TRAVAIL_CLIENT_ID!,
        client_secret: process.env.FRANCE_TRAVAIL_CLIENT_SECRET!,
        scope: 'api_offresdemploiv2 o2dsoffre',
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!tok.ok) throw new Error('Authentification France Travail refusée.');
    const { access_token } = await tok.json();
    const q = new URLSearchParams({ motsCles: p.query, range: '0-29' });
    if (p.contract && CONTRACTS[p.contract]) q.set('typeContrat', CONTRACTS[p.contract]);
    if (p.publishedSinceDays) q.set('minCreationDate', new Date(Date.now() - p.publishedSinceDays * 864e5).toISOString().replace(/\.\d+Z$/, 'Z'));
    const res = await fetch(`${API}?${q}`, { headers: { Authorization: `Bearer ${access_token}` }, signal: AbortSignal.timeout(20000) });
    if (res.status === 204) return [];
    if (!res.ok && res.status !== 206) throw new Error(`France Travail a répondu ${res.status}.`);
    const data = await res.json();
    const now = new Date().toISOString();
    return (data.resultats ?? []).map((o: any): JobResult => ({
      title: o.intitule, companyName: o.entreprise?.nom ?? 'Entreprise non précisée',
      location: o.lieuTravail?.libelle, contract: o.typeContrat, experience: o.experienceLibelle,
      description: o.description ?? '', url: o.origineOffre?.urlOrigine ?? `https://candidat.francetravail.fr/offres/recherche/detail/${o.id}`,
      source: 'France Travail', publishedAt: o.dateCreation, collectedAt: now,
    }));
  },
};
