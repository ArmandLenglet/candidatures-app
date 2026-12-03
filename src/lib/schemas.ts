import { z } from 'zod';
import { cleanText, safeUrl } from './sanitize';

const txt = (max = 500) => z.string().transform(s => cleanText(s, max));
const optUrl = z.string().optional().nullable().transform(s => safeUrl(s));

export const stages = ['A_EXAMINER','SELECTIONNEE','A_PREPARER','ENVOYEE','ENTRETIEN','REFUSEE','OFFRE_RECUE','ARCHIVEE'] as const;

export const loginSchema = z.object({ password: z.string().min(1).max(200) });

export const profileSchema = z.object({
  fullName: txt(200).optional(), email: txt(200).optional(), phone: txt(50).optional(),
  linkedinUrl: z.string().max(300).optional().transform(s => (s ? safeUrl(s) ?? '' : '')),
  cvText: txt(60000).optional(), source: txt(100).optional(),
  targetRoles: z.array(txt(100)).max(30).optional(), locations: z.array(txt(100)).max(30).optional(),
});

export const jobSchema = z.object({
  title: txt(200).pipe(z.string().min(1)), companyName: txt(200).pipe(z.string().min(1)),
  location: txt(200).optional(), remote: z.boolean().optional(), contract: txt(50).optional(),
  experience: txt(100).optional(), description: txt(30000).optional(), url: optUrl,
  source: txt(100).optional(), publishedAt: z.string().optional().nullable(),
  status: z.enum(['sauvegardee','selectionnee','ecartee']).optional(),
});

export const companySchema = z.object({
  name: txt(200).pipe(z.string().min(1)), website: optUrl, careersUrl: optUrl,
  location: txt(200).optional(), sector: txt(200).optional(),
});

export const contactSchema = z.object({
  name: txt(200).pipe(z.string().min(1)), role: txt(200).optional(),
  email: z.string().email().max(200).optional().nullable(),
  emailStatus: z.enum(['VERIFIED','SUGGESTED','MANUAL']).default('MANUAL'),
  emailSource: txt(300).optional(),
}).refine(c => !c.email || ((c.emailStatus === 'MANUAL') || !!c.emailSource), { message: 'Une source est requise pour une adresse vérifiée ou suggérée.' });

export const applicationSchema = z.object({
  stage: z.enum(stages).optional(), sentAt: z.string().optional().nullable(),
  channel: txt(100).optional().nullable(), notes: txt(10000).optional(),
  nextAction: txt(300).optional().nullable(), followUpAt: z.string().optional().nullable(),
  interviewAt: z.string().optional().nullable(),
});

export const searchSchema = z.object({
  query: txt(200).pipe(z.string().min(1)), location: txt(200).optional(), remote: z.boolean().optional(),
  contract: txt(50).optional(), experience: txt(100).optional(), publishedSinceDays: z.number().int().min(1).max(365).optional(),
  connectors: z.array(z.string()).optional(),
});

export const letterRequestSchema = z.object({
  jobId: z.string().min(1), tone: z.enum(['professionnel','chaleureux','dynamique','sobre']).default('professionnel'),
  confirmations: txt(3000).optional(),
});
export const letterUpdateSchema = z.object({ content: txt(20000).pipe(z.string().min(1)), tone: txt(50).optional() });

export const toDate = (s?: string | null) => (s ? new Date(s) : null);
