import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { jobSchema, toDate } from '@/lib/schemas';

export const GET = handler(async (_r, { params }) => {
  const job = await prisma.job.findUnique({ where: { id: params.id }, include: { application: { include: { contacts: true, followUps: true } }, letters: true, company: true } });
  if (!job) throw new AppError('Offre introuvable.', 404);
  return json(job);
});

export const PATCH = handler(async (req, { params }) => {
  const d = jobSchema.partial().parse(await req.json());
  const { publishedAt, ...rest } = d;
  const job = await prisma.job.update({ where: { id: params.id }, data: { ...rest, ...(publishedAt !== undefined ? { publishedAt: toDate(publishedAt) } : {}) } });
  // Selectionner une offre la fait passer en "selectionnee" dans le suivi.
  if (d.status === 'selectionnee') await prisma.application.updateMany({ where: { jobId: params.id, stage: 'A_EXAMINER' }, data: { stage: 'SELECTIONNEE' } });
  return json(job);
});

export const DELETE = handler(async (_r, { params }) => {
  await prisma.job.delete({ where: { id: params.id } });
  return json({ ok: true });
});
