import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

const DIR = process.env.STORAGE_DIR || './storage';
export const MAX_BYTES = (Number(process.env.MAX_UPLOAD_MB) || 5) * 1024 * 1024;

export type CvKind = 'pdf' | 'docx';

/** Detecte le type reel par signature (et non par extension). */
export function detectKind(buf: Buffer): CvKind | null {
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return 'docx';
  return null;
}

export function validateUpload(buf: Buffer): CvKind {
  if (buf.length === 0) throw new Error('Fichier vide.');
  if (buf.length > MAX_BYTES) throw new Error(`Fichier trop volumineux (max ${MAX_BYTES / 1024 / 1024} Mo).`);
  const kind = detectKind(buf);
  if (!kind) throw new Error('Format non pris en charge (PDF ou DOCX uniquement).');
  return kind;
}

export async function saveFile(buf: Buffer, kind: CvKind): Promise<string> {
  await fs.mkdir(DIR, { recursive: true });
  const name = `${randomUUID()}.${kind}`;
  await fs.writeFile(path.join(DIR, name), buf, { mode: 0o600 });
  return name;
}

export async function readFile(name: string): Promise<Buffer> {
  return fs.readFile(path.join(DIR, path.basename(name)));
}

export async function removeFile(name: string | null | undefined) {
  if (!name) return;
  await fs.rm(path.join(DIR, path.basename(name)), { force: true });
}
