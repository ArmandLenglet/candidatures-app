import { handler, json, AppError } from '@/lib/http';
import { prisma } from '@/lib/db';
import { validateUpload, saveFile, removeFile, readFile } from '@/lib/storage';
import { extractText } from '@/lib/cv-extract';
import { cleanText } from '@/lib/sanitize';

export const POST = handler(async req => {
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) throw new AppError('Aucun fichier reçu.');
  const buf = Buffer.from(await file.arrayBuffer());
  let kind;
  try { kind = validateUpload(buf); } catch (e) { throw new AppError((e as Error).message, 400); }
  let text: string;
  try { text = cleanText(await extractText(buf, kind), 60000); }
  catch { throw new AppError('Lecture du fichier impossible. Collez le texte du CV à la place.', 422); }
  if (text.length < 50) throw new AppError('Peu ou pas de texte extrait (PDF scanné ?). Collez le texte du CV.', 422);
  const old = await prisma.profile.findUnique({ where: { id: 1 } });
  const name = await saveFile(buf, kind);
  await removeFile(old?.cvFilePath);
  const p = await prisma.profile.upsert({
    where: { id: 1 }, update: { cvText: text, cvFilePath: name, source: `CV importé (${kind.toUpperCase()})`, analysisValidated: false },
    create: { id: 1, cvText: text, cvFilePath: name, source: `CV importé (${kind.toUpperCase()})` },
  });
  return json({ ok: true, chars: p.cvText.length });
});

/** Telechargement du CV d'origine (acces prive, authentifie). */
export const GET = handler(async () => {
  const p = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!p?.cvFilePath) throw new AppError('Aucun CV enregistré.', 404);
  const buf = await readFile(p.cvFilePath);
  const ext = p.cvFilePath.endsWith('.pdf') ? 'pdf' : 'docx';
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': ext === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': `attachment; filename="cv.${ext}"`, 'Cache-Control': 'private, no-store' } });
});
