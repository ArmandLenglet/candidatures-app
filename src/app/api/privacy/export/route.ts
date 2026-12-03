import { handler } from '@/lib/http';
import { prisma } from '@/lib/db';

/** Export JSON de toutes les donnees personnelles (portabilite). */
export const GET = handler(async () => {
  const data = {
    exportedAt: new Date().toISOString(),
    profile: await prisma.profile.findUnique({ where: { id: 1 } }),
    companies: await prisma.company.findMany({ include: { contacts: true } }),
    jobs: await prisma.job.findMany({ include: { application: { include: { contacts: true, followUps: true } }, letters: true } }),
  };
  return new Response(JSON.stringify(data, null, 2), { headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="export-donnees.json"', 'Cache-Control': 'private, no-store' } });
});
