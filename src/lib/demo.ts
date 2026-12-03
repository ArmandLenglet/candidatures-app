import { prisma } from './db';

/** Jeu de donnees de demonstration: tout est marque isDemo et prefixe "[DÉMO]". Ce ne sont pas de vraies offres. */
export async function seedDemo(): Promise<number> {
  if (await prisma.job.count({ where: { isDemo: true } })) return 0;
  const day = (n: number) => new Date(Date.now() + n * 864e5);
  const co = await prisma.company.create({ data: { name: '[DÉMO] Société Exemple', sector: 'Logiciel', location: 'Lille', source: 'démo', isDemo: true, careersUrl: 'https://example.com/carrieres', contacts: { create: { name: 'Contact fictif', role: 'RH', email: 'rh@example.com', emailStatus: 'SUGGESTED', emailSource: 'Démo (fictif)' } } } });
  const defs: Array<[string, string, string | null, Date | null, Date | null, string]> = [
    ['[DÉMO] Développeur web', 'A_EXAMINER', null, null, null, 'sauvegardee'],
    ['[DÉMO] Chef de projet digital', 'ENVOYEE', 'Site carrière', day(-10), day(-3), 'selectionnee'],
    ['[DÉMO] Analyste données', 'ENTRETIEN', 'E-mail', day(-14), day(2), 'selectionnee'],
  ];
  let n = 0;
  for (const [title, stage, channel, sent, follow, status] of defs) {
    await prisma.job.create({ data: { title, companyName: co.name, companyId: co.id, location: 'Lille', description: 'Offre fictive de démonstration.', source: 'démo', url: `https://example.com/demo/${n}`, status, isDemo: true, application: { create: { stage: stage as any, channel, sentAt: sent, followUpAt: follow, interviewAt: stage === 'ENTRETIEN' ? day(4) : null } } } });
    n++;
  }
  return n;
}
