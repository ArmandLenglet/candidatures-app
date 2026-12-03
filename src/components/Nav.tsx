'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const items = [['/', 'Tableau de bord'], ['/profil', 'Profil'], ['/offres', 'Offres'], ['/candidatures', 'Candidatures'], ['/entreprises', 'Entreprises'], ['/parametres', 'Paramètres']];

export default function Nav() {
  const path = usePathname(); const router = useRouter();
  return (
    <nav className="side" aria-label="Navigation principale">
      {items.map(([href, label]) => (
        <Link key={href} href={href} aria-current={(href === '/' ? path === '/' : path.startsWith(href)) ? 'page' : undefined}>{label}</Link>
      ))}
      <a href="#" onClick={async e => { e.preventDefault(); await fetch('/api/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh(); }}>Déconnexion</a>
    </nav>
  );
}
