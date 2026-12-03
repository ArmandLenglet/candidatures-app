import mammoth from 'mammoth';
import type { CvKind } from './storage';

export async function extractText(buf: Buffer, kind: CvKind): Promise<string> {
  if (kind === 'pdf') {
    const pdf = (await import('pdf-parse')).default;
    return (await pdf(buf)).text;
  }
  return (await mammoth.extractRawText({ buffer: buf })).value;
}
