import { z } from 'zod';

export const analysisSchema = z.object({
  skills: z.array(z.string()).default([]),
  experiences: z.array(z.object({ title: z.string(), company: z.string().default(''), period: z.string().default(''), summary: z.string().default('') })).default([]),
  education: z.array(z.object({ degree: z.string(), school: z.string().default(''), year: z.string().default('') })).default([]),
  sectors: z.array(z.string()).default([]),
  targetRoles: z.array(z.string()).default([]),
  locations: z.array(z.string()).default([]),
});
export type Analysis = z.infer<typeof analysisSchema>;

export const ANALYSIS_SYSTEM = `Tu extrais des informations d'un CV en français.
Règles: n'invente RIEN; n'utilise que ce qui est écrit dans le texte; laisse vide si absent.
Format JSON: {"skills":[],"experiences":[{"title","company","period","summary"}],"education":[{"degree","school","year"}],"sectors":[],"targetRoles":[],"locations":[]}`;

export const letterSchema = z.object({
  letter: z.string(),
  matching: z.array(z.object({ criterion: z.string(), evidence: z.string() })).default([]),
  gaps: z.array(z.string()).default([]),
  missingInfo: z.array(z.string()).default([]),
});

export const LETTER_SYSTEM = (tone: string) => `Tu rédiges une lettre de motivation en français, ton ${tone}.
Règles strictes:
- Utilise UNIQUEMENT les faits du profil validé fourni. N'invente aucune expérience, diplôme, compétence, chiffre ou résultat.
- Si une information utile manque, ne l'invente pas: ajoute-la dans missingInfo.
- matching: critères de l'annonce couverts, avec la preuve tirée du profil.
- gaps: critères de l'annonce non couverts par le profil.
Format JSON: {"letter":"...","matching":[{"criterion","evidence"}],"gaps":[],"missingInfo":[]}`;

export const FOLLOWUP_SYSTEM = `Tu rédiges un court message de relance de candidature en français, poli et factuel.
N'invente aucun fait. Utilise uniquement l'annonce et l'historique fournis. Réponds en texte brut, sans objet ni signature inventée.`;
