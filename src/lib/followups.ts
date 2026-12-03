export type Due = 'retard' | 'aujourdhui' | 'a_venir' | 'aucune';

/** Statut d'une relance par rapport a maintenant (comparaison au jour pres). */
export function followUpStatus(followUpAt: Date | null | undefined, now = new Date()): Due {
  if (!followUpAt) return 'aucune';
  const d = new Date(followUpAt); d.setHours(0, 0, 0, 0);
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  if (d < n) return 'retard';
  if (d.getTime() === n.getTime()) return 'aujourdhui';
  return 'a_venir';
}

export const ACTIVE_STAGES = ['SELECTIONNEE', 'A_PREPARER', 'ENVOYEE', 'ENTRETIEN'];
