import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { isAuthed } from './session';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/** Enveloppe de route: authentification + gestion d'erreurs sans fuite de donnees personnelles. */
export function handler(fn: (req: Request, ctx: any) => Promise<Response>) {
  return async (req: Request, ctx: any) => {
    try {
      if (!(await isAuthed())) return json({ error: 'Non authentifié.' }, 401);
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof ZodError) return json({ error: 'Données invalides.', details: e.flatten().fieldErrors }, 400);
      if (e instanceof AppError) return json({ error: e.message }, e.status);
      console.error('Erreur serveur:', (e as Error).name); // pas de contenu utilisateur dans les logs
      return json({ error: 'Erreur interne.' }, 500);
    }
  };
}

export class AppError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
