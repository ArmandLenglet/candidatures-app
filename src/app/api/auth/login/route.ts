import { json } from '@/lib/http';
import { getSession } from '@/lib/session';
import { verifyPassword } from '@/lib/password';
import { loginSchema } from '@/lib/schemas';

const attempts = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  const a = attempts.get(ip);
  if (a && a.n >= 5 && Date.now() - a.t < 15 * 60_000) return json({ error: 'Trop de tentatives. Réessayez plus tard.' }, 429);
  const parsed = loginSchema.safeParse(await req.json().catch(() => ({})));
  const hash = process.env.APP_PASSWORD_HASH;
  if (!hash) return json({ error: 'APP_PASSWORD_HASH n\'est pas configuré (voir README).' }, 503);
  if (!parsed.success || !verifyPassword(parsed.data.password, hash)) {
    attempts.set(ip, { n: (a && Date.now() - a.t < 15 * 60_000 ? a.n : 0) + 1, t: Date.now() });
    return json({ error: 'Mot de passe incorrect.' }, 401);
  }
  attempts.delete(ip);
  const s = await getSession(); s.authed = true; await s.save();
  return json({ ok: true });
}
