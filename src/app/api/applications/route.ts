import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';

export const GET = handler(async () => json(await prisma.application.findMany({ orderBy: { updatedAt: 'desc' }, include: { job: true, contacts: true } })));
