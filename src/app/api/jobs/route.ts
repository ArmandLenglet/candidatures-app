import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { jobSchema, toDate } from '@/lib/schemas';

export const GET = handler(async req => {
  const status = new URL(req.url).searchParams.get('status') ?? undefined;
  const jobs = await prisma.job.findMany({ where: status ? { status } : {}, orderBy: { collectedAt: 'desc' }, include: { application: true } });
  return json(jobs);
});

/** Cree/sauvegarde une offre (manuelle ou issue d'une recherche) et sa candidature associee. */
export const POST = handler(async req => {
  const d = jobSchema.parse(await req.json());
  const data = { ...d, publishedAt: toDate(d.publishedAt), source: d.source || 'manuel' };
  const existing = data.url ? await prisma.job.findFirst({ where: { source: data.source, url: data.url } }) : null;
  const job = existing ?? await prisma.job.create({ data: { ...data, application: { create: {} } } });
  return json(job, existing ? 200 : 201);
});
