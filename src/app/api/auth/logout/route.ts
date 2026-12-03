import { json } from '@/lib/http';
import { getSession } from '@/lib/session';

export async function POST() {
  const s = await getSession(); s.destroy();
  return json({ ok: true });
}
