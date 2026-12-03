import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { applicationSchema, contactSchema, toDate } from '@/lib/schemas';

export const PATCH = handler(async (req, { params }) => {
  const d = applicationSchema.parse(await req.json());
  const data: Record<string, unknown> = { ...d };
  for (const k of ['sentAt', 'followUpAt', 'interviewAt'] as const) if (d[k] !== undefined) data[k] = toDate(d[k]);
  if (d.stage === 'ENVOYEE' && d.sentAt === undefined) {
    const cur = await prisma.application.findUnique({ where: { id: params.id } });
    if (!cur?.sentAt) data.sentAt = new Date();
  }
  return json(await prisma.application.update({ where: { id: params.id }, data, include: { job: true, contacts: true } }));
});

export const POST = handler(async (req, { params }) => {
  const c = contactSchema.parse(await req.json());
  return json(await prisma.contact.create({ data: { ...c, applicationId: params.id } }), 201);
});
