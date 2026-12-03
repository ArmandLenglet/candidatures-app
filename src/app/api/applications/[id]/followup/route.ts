import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { chat, clip } from '@/lib/llm';
import { FOLLOWUP_SYSTEM } from '@/lib/prompts';
import { z } from 'zod';

/** POST: genere un BROUILLON de relance. Rien n'est envoye: l'envoi reste manuel. */
export const POST = handler(async (_r, { params }) => {
  const app = await prisma.application.findUnique({ where: { id: params.id }, include: { job: true, followUps: true } });
  if (!app) throw new AppError('Candidature introuvable.', 404);
  const ctx = `Offre: ${app.job.title} chez ${app.job.companyName}\nEnvoyée le: ${app.sentAt?.toISOString().slice(0, 10) ?? 'inconnu'} via ${app.channel ?? 'canal inconnu'}\nNotes: ${app.notes}\nRelances déjà faites: ${app.followUps.filter(f => f.confirmedSent).length}\nAnnonce:\n${clip(app.job.description, 6000)}`;
  const draft = (await chat(FOLLOWUP_SYSTEM, ctx)).trim();
  const f = await prisma.followUp.create({ data: { applicationId: app.id, draft } });
  return json(f, 201);
});

/** PUT: l'utilisateur confirme avoir envoye lui-meme la relance (et peut avoir edite le texte). */
export const PUT = handler(async (req, { params }) => {
  const b = z.object({ followUpId: z.string(), draft: z.string().max(5000).optional(), confirmedSent: z.boolean(), nextFollowUpAt: z.string().optional().nullable() }).parse(await req.json());
  const f = await prisma.followUp.update({ where: { id: b.followUpId }, data: { ...(b.draft ? { draft: b.draft } : {}), confirmedSent: b.confirmedSent } });
  if (b.confirmedSent) await prisma.application.update({ where: { id: params.id }, data: { followUpAt: b.nextFollowUpAt ? new Date(b.nextFollowUpAt) : null } });
  return json(f);
});
