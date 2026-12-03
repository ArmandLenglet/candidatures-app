'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, fmt, STAGES } from '@/components/api';

export default function Dashboard() {
  const [d, setD] = useState<any>(null); const [err, setErr] = useState('');
  useEffect(() => { api('/api/dashboard').then(setD).catch(e => setErr(e.message)); }, []);
  if (err) return <div role="alert" className="error">{err}</div>;
  if (!d) return <p aria-busy="true">Chargement…</p>;
  const cal = [...d.calendar].sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  const empty = d.savedJobs === 0 && d.activeApplications === 0;
  return (<>
    <h1>Tableau de bord</h1>
    {empty && <div className="card empty"><p>Aucune donnée pour l'instant.</p><p><Link className="btn" href="/profil">Commencer par votre profil</Link> <Link className="btn secondary" href="/parametres">Charger la démo</Link></p></div>}
    <div className="grid">
      <div className="card"><div className="stat">{d.savedJobs}</div>Offres sauvegardées</div>
      <div className="card"><div className="stat">{d.activeApplications}</div>Candidatures en cours</div>
      <div className="card"><div className="stat">{d.upcomingInterviews.length}</div>Entretiens à venir</div>
      <div className="card"><div className="stat">{d.overdue.length + d.dueToday.length}</div>Relances dues</div>
    </div>
    <section className="card" aria-labelledby="r"><h2 id="r">Relances</h2>
      {d.overdue.length + d.dueToday.length === 0 ? <p className="empty">Aucune relance due.</p> :
        <ul>{d.overdue.map((a: any) => <li key={a.id}><span className="badge late">En retard</span> {a.title} — {a.company} (prévue {fmt(a.followUpAt)}) <Link href={`/candidatures?id=${a.id}`}>Ouvrir</Link></li>)}
          {d.dueToday.map((a: any) => <li key={a.id}><span className="badge">Aujourd'hui</span> {a.title} — {a.company} <Link href={`/candidatures?id=${a.id}`}>Ouvrir</Link></li>)}</ul>}
    </section>
    <section className="card" aria-labelledby="c"><h2 id="c">Calendrier des entretiens et relances</h2>
      {cal.length === 0 ? <p className="empty">Aucun événement planifié.</p> :
        <table><caption className="sr-only">Événements à venir</caption><thead><tr><th>Date</th><th>Type</th><th>Offre</th><th>Étape</th></tr></thead>
          <tbody>{cal.map((e: any, i: number) => <tr key={i}><td>{fmt(e.date)}</td><td>{e.type}</td><td>{e.title} — {e.company} {e.isDemo && <span className="badge demo">DÉMO</span>}</td><td>{STAGES[e.stage]}</td></tr>)}</tbody></table>}
    </section>
  </>);
}
