import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { seedDemo } from '@/lib/demo';

export const POST = handler(async () => json({ created: await seedDemo() }, 201));
export const DELETE = handler(async () => {
  await prisma.job.deleteMany({ where: { isDemo: true } });
  await prisma.company.deleteMany({ where: { isDemo: true } });
  return json({ ok: true });
});
