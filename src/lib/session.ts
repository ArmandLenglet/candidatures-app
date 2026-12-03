import { getIronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

export interface SessionData { authed?: boolean }

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET || 'dev-only-secret-dev-only-secret-0000',
  cookieName: 'candidatures_session',
  cookieOptions: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 60 * 60 * 24 * 7 },
};

export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions);
}

/** Utilisable dans les routes API : renvoie true si connecte. */
export async function isAuthed(): Promise<boolean> {
  const s = await getSession();
  return s.authed === true;
}
