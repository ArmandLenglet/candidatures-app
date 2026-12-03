import { describe, it, expect } from 'vitest';
import { detectKind, validateUpload } from '../src/lib/storage';

describe('validation des CV', () => {
  it('reconnaît un PDF par sa signature', () => { expect(detectKind(Buffer.from('%PDF-1.7 ...'))).toBe('pdf'); });
  it('reconnaît un DOCX (zip)', () => { expect(detectKind(Buffer.from([0x50, 0x4b, 0x03, 0x04, 0, 0]))).toBe('docx'); });
  it('refuse un exécutable renommé en .pdf', () => { expect(() => validateUpload(Buffer.from('MZ\x90\x00 faux'))).toThrow(/Format/); });
  it('refuse un fichier vide', () => { expect(() => validateUpload(Buffer.alloc(0))).toThrow(/vide/); });
  it('refuse un fichier trop gros', () => { expect(() => validateUpload(Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(6 * 1024 * 1024)]))).toThrow(/volumineux/); });
});
