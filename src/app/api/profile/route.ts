import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { profileSchema } from '@/lib/schemas';

export const GET = handler(async () => {
  const p = await prisma.profile.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  return json(p);
});

export const PUT = handler(async req => {
  const data = profileSchema.parse(await req.json());
  const p = await prisma.profile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  return json(p);
});
