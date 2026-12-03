import './globals.css';
import type { ReactNode } from 'react';
import Nav from '@/components/Nav';
import { isAuthed } from '@/lib/session';

export const metadata = { title: 'Candidatures', description: 'Recherche d\'emploi, lettres et suivi' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const authed = await isAuthed();
  return (
    <html lang="fr"><body>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <div className="layout">
        {authed && <Nav />}
        <main id="contenu">{children}</main>
      </div>
    </body></html>
  );
}
