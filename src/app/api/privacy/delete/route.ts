import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { removeFile } from '@/lib/storage';
import { z } from 'zod';

/** Suppression definitive de toutes les donnees. Exige la confirmation explicite "SUPPRIMER". */
export const POST = handler(async req => {
  const { confirm } = z.object({ confirm: z.string() }).parse(await req.json());
  if (confirm !== 'SUPPRIMER') throw new AppError('Confirmation incorrecte.');
  const p = await prisma.profile.findUnique({ where: { id: 1 } });
  await removeFile(p?.cvFilePath);
  await prisma.$transaction([prisma.followUp.deleteMany(), prisma.letter.deleteMany(), prisma.contact.deleteMany(), prisma.application.deleteMany(), prisma.job.deleteMany(), prisma.company.deleteMany(), prisma.profile.deleteMany()]);
  return json({ ok: true });
});
