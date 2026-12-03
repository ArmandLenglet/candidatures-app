import type { JobSourceConnector, SearchParams, JobResult } from './types';

export const adzuna: JobSourceConnector = {
  id: 'adzuna', label: 'Adzuna (API)',
  requiredEnv: ['ADZUNA_APP_ID', 'ADZUNA_APP_KEY'],
  isConfigured: () => Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
  async search(p: SearchParams): Promise<JobResult[]> {
    const q = new URLSearchParams({
      app_id: process.env.ADZUNA_APP_ID!, app_key: process.env.ADZUNA_APP_KEY!,
      what: p.query, results_per_page: '30', 'content-type': 'application/json',
    });
    if (p.location) q.set('where', p.location);
    if (p.publishedSinceDays) q.set('max_days_old', String(p.publishedSinceDays));
    if (p.contract === 'CDI') q.set('permanent', '1');
    if (p.contract === 'CDD') q.set('contract', '1');
    const res = await fetch(`https://api.adzuna.com/v1/api/jobs/fr/search/1?${q}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`Adzuna a répondu ${res.status}.`);
    const data = await res.json();
    const now = new Date().toISOString();
    return (data.results ?? []).map((o: any): JobResult => ({
      title: o.title, companyName: o.company?.display_name ?? 'Entreprise non précisée',
      location: o.location?.display_name, contract: o.contract_type ?? o.contract_time,
      description: o.description ?? '', url: o.redirect_url, source: 'Adzuna',
      publishedAt: o.created, collectedAt: now,
    }));
  },
};
