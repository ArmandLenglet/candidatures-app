import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { letterUpdateSchema } from '@/lib/schemas';
import { letterToDocx, letterToPdf } from '@/lib/export-letter';

export const PUT = handler(async (req, { params }) => {
  const d = letterUpdateSchema.parse(await req.json());
  return json(await prisma.letter.update({ where: { id: params.id }, data: d }));
});

export const DELETE = handler(async (_r, { params }) => { await prisma.letter.delete({ where: { id: params.id } }); return json({ ok: true }); });

/** GET ?format=pdf|docx */
export const GET = handler(async (req, { params }) => {
  const l = await prisma.letter.findUnique({ where: { id: params.id } });
  if (!l) throw new AppError('Lettre introuvable.', 404);
  const format = new URL(req.url).searchParams.get('format') ?? 'pdf';
  const h = { 'Cache-Control': 'private, no-store' };
  if (format === 'docx') {
    const docx = new Uint8Array(await letterToDocx(l.content));
    return new Response(docx, { headers: { ...h, 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': 'attachment; filename="lettre.docx"' } });
  }
  const pdf = new Uint8Array(await letterToPdf(l.content));
  return new Response(pdf, { headers: { ...h, 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="lettre.pdf"' } });
});
