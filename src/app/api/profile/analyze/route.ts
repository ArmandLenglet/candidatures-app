import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { chatJson, clip } from '@/lib/llm';
import { analysisSchema, ANALYSIS_SYSTEM } from '@/lib/prompts';
import { z } from 'zod';

/** POST: lance l'analyse LLM. PUT: enregistre l'analyse corrigee par l'utilisateur et la valide. */
export const POST = handler(async () => {
  const p = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!p || p.cvText.trim().length < 50) throw new AppError('Importez ou collez d\'abord votre CV.');
  const analysis = await chatJson(analysisSchema, ANALYSIS_SYSTEM, clip(p.cvText));
  await prisma.profile.update({ where: { id: 1 }, data: { analysis, analysisValidated: false } });
  return json({ analysis, validated: false });
});

export const PUT = handler(async req => {
  const body = z.object({ analysis: analysisSchema }).parse(await req.json());
  const a = body.analysis;
  const p = await prisma.profile.update({
    where: { id: 1 },
    data: { analysis: a, analysisValidated: true, targetRoles: a.targetRoles, locations: a.locations },
  });
  return json({ analysis: p.analysis, validated: true });
});
