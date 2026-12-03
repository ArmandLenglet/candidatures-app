import { z } from 'zod';
import { AppError } from './http';

const BASE = process.env.LLM_BASE_URL;
const MODEL = process.env.LLM_MODEL;

export const llmConfigured = () => Boolean(BASE && MODEL);

/** Contexte du modele ~40k tokens: on borne les entrees (approx. 4 car./token). */
export const clip = (s: string, max = 24000) => (s.length > max ? s.slice(0, max) : s);

export async function chat(system: string, user: string, json = false): Promise<string> {
  if (!llmConfigured()) throw new AppError('Aucun LLM configuré (LLM_BASE_URL / LLM_MODEL).', 503);
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (process.env.LLM_API_KEY) headers.Authorization = `Bearer ${process.env.LLM_API_KEY}`;
  let res: Response;
  try {
    res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST', headers,
      signal: AbortSignal.timeout(180_000),
      body: JSON.stringify({
        model: MODEL, temperature: 0.2,
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });
  } catch { throw new AppError('Le serveur LLM est injoignable.', 502); }
  if (!res.ok) throw new AppError(`Le serveur LLM a répondu ${res.status}.`, 502);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

/** Appel LLM avec sortie JSON validee par Zod (1 nouvel essai). */
export async function chatJson<T>(schema: z.ZodType<T>, system: string, user: string): Promise<T> {
  for (let i = 0; i < 2; i++) {
    const raw = await chat(system + '\nRéponds uniquement par un objet JSON valide.', user, true);
    try {
      const m = raw.match(/\{[\s\S]*\}/);
      return schema.parse(JSON.parse(m ? m[0] : raw));
    } catch { /* nouvel essai */ }
  }
  throw new AppError('Réponse du LLM invalide. Réessayez ou complétez à la main.', 502);
}
