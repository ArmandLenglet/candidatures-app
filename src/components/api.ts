'use client';
/** Appel API avec message d'erreur lisible. */
export async function api<T = any>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, { ...rest, headers: json ? { 'Content-Type': 'application/json' } : undefined, body: json ? JSON.stringify(json) : rest.body });
  if (res.status === 401 && typeof window !== 'undefined') window.location.href = '/login';
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data as T;
}

export const STAGES: Record<string, string> = { A_EXAMINER: 'À examiner', SELECTIONNEE: 'Sélectionnée', A_PREPARER: 'Candidature à préparer', ENVOYEE: 'Envoyée', ENTRETIEN: 'Entretien', REFUSEE: 'Refusée', OFFRE_RECUE: 'Offre reçue', ARCHIVEE: 'Archivée' };
export const fmt = (d?: string | Date | null) => (d ? new Date(d).toLocaleDateString('fr-FR') : '—');
export const toInput = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 10) : '');
