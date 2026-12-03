import { handler, json, AppError } from '@/lib/http';
import { connectors } from '@/lib/connectors';
import { searchSchema } from '@/lib/schemas';

/** Interroge uniquement les connecteurs configures. Aucun resultat n'est simule. */
export const POST = handler(async req => {
  const p = searchSchema.parse(await req.json());
  const active = connectors.filter(c => c.isConfigured() && (!p.connectors || p.connectors.includes(c.id)));
  if (active.length === 0) throw new AppError('Aucun connecteur d\'offres n\'est configuré. Renseignez les variables d\'environnement (voir README) ou ajoutez une offre manuellement.', 503);
  const settled = await Promise.allSettled(active.map(c => c.search(p)));
  const results = settled.flatMap(s => (s.status === 'fulfilled' ? s.value : []));
  const errors = settled.map((s, i) => (s.status === 'rejected' ? { connector: active[i].label, error: (s.reason as Error).message } : null)).filter(Boolean);
  let filtered = results;
  if (p.remote) filtered = filtered.filter(r => /télétravail|remote/i.test(`${r.title} ${r.description} ${r.location ?? ''}`));
  return json({ results: filtered, errors, collectedAt: new Date().toISOString() });
});
