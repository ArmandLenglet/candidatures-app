'use client';
import { useEffect, useState } from 'react';
import { api } from '@/components/api';

export default function Entreprises() {
  const [list, setList] = useState<any[]>([]); const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', website: '', careersUrl: '', location: '', sector: '' });
  const [c, setC] = useState({ name: '', role: '', email: '', emailStatus: 'MANUAL', emailSource: '' });
  const [target, setTarget] = useState('');
  const load = () => api('/api/companies').then(setList).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  async function add(e: React.FormEvent) { e.preventDefault(); try { await api('/api/companies', { method: 'POST', json: f }); setF({ name: '', website: '', careersUrl: '', location: '', sector: '' }); load(); } catch (x) { setErr((x as Error).message); } }
  async function addContact(e: React.FormEvent) { e.preventDefault(); try { await api(`/api/companies/${target}`, { method: 'POST', json: { ...c, email: c.email || null } }); setC({ name: '', role: '', email: '', emailStatus: 'MANUAL', emailSource: '' }); load(); } catch (x) { setErr((x as Error).message); } }
  async function del(id: string) { if (confirm('Supprimer cette entreprise et ses contacts ?')) { await api(`/api/companies/${id}`, { method: 'DELETE' }); load(); } }
  const label = (s: string) => (s === 'VERIFIED' ? 'vérifié' : s === 'SUGGESTED' ? 'suggéré, non vérifié' : 'saisi manuellement');
  return (<>
    <h1>Entreprises</h1>
    {err && <div role="alert" className="error">{err}</div>}
    <div className="info">Aucune recherche automatique d'entreprises n'est active : ajoutez celles que vous identifiez (pages carrière publiques). Une adresse e-mail n'est jamais générée : indiquez sa source.</div>
    <section className="card"><h2>Ajouter une entreprise</h2><form onSubmit={add}>
      {(['name', 'website', 'careersUrl', 'location', 'sector'] as const).map(k => <div key={k}><label htmlFor={`e-${k}`}>{{ name: 'Nom', website: 'Site web', careersUrl: 'Page carrières', location: 'Lieu', sector: 'Secteur' }[k]}</label><input id={`e-${k}`} required={k === 'name'} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>)}
      <p><button>Ajouter</button></p></form></section>
    {list.length > 0 && <section className="card"><h2>Ajouter un contact</h2><form onSubmit={addContact}>
      <label htmlFor="ct">Entreprise</label><select id="ct" required value={target} onChange={e => setTarget(e.target.value)}><option value="">Choisir…</option>{list.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      <label htmlFor="cn">Nom</label><input id="cn" required value={c.name} onChange={e => setC({ ...c, name: e.target.value })} />
      <label htmlFor="cr">Fonction</label><input id="cr" value={c.role} onChange={e => setC({ ...c, role: e.target.value })} />
      <label htmlFor="ce">E-mail (public uniquement)</label><input id="ce" type="email" value={c.email} onChange={e => setC({ ...c, email: e.target.value })} />
      <label htmlFor="cs">Statut de l'e-mail</label><select id="cs" value={c.emailStatus} onChange={e => setC({ ...c, emailStatus: e.target.value })}><option value="MANUAL">Saisi manuellement</option><option value="VERIFIED">Vérifié (source publique)</option><option value="SUGGESTED">Simplement suggéré</option></select>
      <label htmlFor="cso">Source de l'e-mail (URL ou description)</label><input id="cso" value={c.emailSource} onChange={e => setC({ ...c, emailSource: e.target.value })} />
      <p><button>Ajouter le contact</button></p></form></section>}
    {list.length === 0 ? <p className="empty card">Aucune entreprise enregistrée.</p> : list.map(x => <article key={x.id} className="card"><h2>{x.name} {x.isDemo && <span className="badge demo">DÉMO</span>}</h2>
      <p>{x.sector} {x.location && `— ${x.location}`} · {x._count.jobs} offre(s)</p>
      {x.careersUrl && <p><a href={x.careersUrl} target="_blank" rel="noopener noreferrer">Page carrières</a></p>}
      <ul>{x.contacts.map((k: any) => <li key={k.id}>{k.name} {k.role && `(${k.role})`} {k.email && <>— {k.email} <span className="badge">{label(k.emailStatus)}</span> {k.emailSource && <small>source : {k.emailSource}</small>}</>}</li>)}</ul>
      <button className="danger" onClick={() => del(x.id)}>Supprimer</button></article>)}
  </>);
}
