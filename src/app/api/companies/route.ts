import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { companySchema } from '@/lib/schemas';

export const GET = handler(async () => json(await prisma.company.findMany({ orderBy: { createdAt: 'desc' }, include: { contacts: true, _count: { select: { jobs: true } } } })));

export const POST = handler(async req => {
  const d = companySchema.parse(await req.json());
  return json(await prisma.company.create({ data: { ...d, source: 'manuel' } }), 201);
});
