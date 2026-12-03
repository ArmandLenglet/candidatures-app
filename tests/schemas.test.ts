import { describe, it, expect } from 'vitest';
import { contactSchema, jobSchema } from '../src/lib/schemas';
import { cleanText, safeUrl } from '../src/lib/sanitize';

describe('validation et nettoyage', () => {
  it('retire les balises HTML', () => { expect(cleanText('Bonjour <script>alert(1)</script>')).toBe('Bonjour alert(1)'); });
  it('refuse les URL non http(s)', () => { expect(safeUrl('javascript:alert(1)')).toBeNull(); expect(safeUrl('https://example.com')).toContain('example.com'); });
  it('exige une source pour un e-mail vérifié ou suggéré', () => {
    expect(contactSchema.safeParse({ name: 'A', email: 'a@b.fr', emailStatus: 'VERIFIED' }).success).toBe(false);
    expect(contactSchema.safeParse({ name: 'A', email: 'a@b.fr', emailStatus: 'VERIFIED', emailSource: 'https://b.fr/contact' }).success).toBe(true);
  });
  it('refuse une offre sans titre', () => { expect(jobSchema.safeParse({ title: '', companyName: 'X' }).success).toBe(false); });
});
