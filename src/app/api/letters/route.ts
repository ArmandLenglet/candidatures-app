import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { chatJson, clip } from '@/lib/llm';
import { letterSchema, LETTER_SYSTEM } from '@/lib/prompts';
import { letterRequestSchema } from '@/lib/schemas';

export const POST = handler(async req => {
  const d = letterRequestSchema.parse(await req.json());
  const [profile, job] = await Promise.all([prisma.profile.findUnique({ where: { id: 1 } }), prisma.job.findUnique({ where: { id: d.jobId } })]);
  if (!job) throw new AppError('Offre introuvable.', 404);
  if (!profile?.analysis || !profile.analysisValidated) throw new AppError('Validez d\'abord l\'analyse de votre profil (page Profil).', 409);
  const user = `PROFIL VALIDÉ:\n${JSON.stringify(profile.analysis)}\nNom: ${profile.fullName}\n\nCONFIRMATIONS DE L'UTILISATEUR:\n${d.confirmations ?? '(aucune)'}\n\nANNONCE:\n${job.title} chez ${job.companyName} (${job.location ?? ''})\n${clip(job.description, 12000)}`;
  const out = await chatJson(letterSchema, LETTER_SYSTEM(d.tone), user);
  const letter = await prisma.letter.create({ data: { jobId: job.id, tone: d.tone, content: out.letter, missing: { missingInfo: out.missingInfo, gaps: out.gaps }, matching: out.matching } });
  return json(letter, 201);
});
