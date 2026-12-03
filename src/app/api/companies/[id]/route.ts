import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { companySchema, contactSchema } from '@/lib/schemas';

export const PATCH = handler(async (req, { params }) => json(await prisma.company.update({ where: { id: params.id }, data: companySchema.partial().parse(await req.json()) })));
export const DELETE = handler(async (_r, { params }) => { await prisma.company.delete({ where: { id: params.id } }); return json({ ok: true }); });

/** Ajout d'un contact: l'e-mail n'est jamais genere, seulement saisi avec sa source. */
export const POST = handler(async (req, { params }) => {
  const c = contactSchema.parse(await req.json());
  return json(await prisma.contact.create({ data: { ...c, companyId: params.id } }), 201);
});
