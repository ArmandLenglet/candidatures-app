'use client';
import { useEffect, useMemo, useState } from 'react';
import { api, fmt, toInput, STAGES } from '@/components/api';

const isLate = (d?: string | null) => !!d && new Date(d).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0);

export default function Candidatures() {
  const [apps, setApps] = useState<any[]>([]); const [view, setView] = useState<'kanban' | 'liste'>('kanban');
  const [search, setSearch] = useState(''); const [stage, setStage] = useState(''); const [sort, setSort] = useState('updatedAt');
  const [sel, setSel] = useState<any>(null); const [draft, setDraft] = useState<any>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const load = () => api('/api/applications').then(setApps).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const list = useMemo(() => apps.filter(a => (!stage || a.stage === stage) && `${a.job.title} ${a.job.companyName}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sort === 'followUpAt' ? (+new Date(a.followUpAt ?? 8.64e15) - +new Date(b.followUpAt ?? 8.64e15)) : sort === 'title' ? a.job.title.localeCompare(b.job.title) : +new Date(b.updatedAt) - +new Date(a.updatedAt)), [apps, search, stage, sort]);
  const patch = async (id: string, data: any) => { try { const u = await api(`/api/applications/${id}`, { method: 'PATCH', json: data }); setSel((s: any) => (s?.id === id ? u : s)); load(); } catch (e) { setErr((e as Error).message); } };
  async function genFollow() { setBusy(true); setErr(''); try { setDraft(await api(`/api/applications/${sel.id}/followup`, { method: 'POST' })); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } }
  async function confirmSent() { if (!confirm('Confirmez-vous avoir envoyé vous-même cette relance ?')) return; const next = prompt('Prochaine relance (AAAA-MM-JJ), vide pour aucune :') || null; await api(`/api/applications/${sel.id}/followup`, { method: 'PUT', json: { followUpId: draft.id, draft: draft.draft, confirmedSent: true, nextFollowUpAt: next } }); setDraft(null); load(); }

  return (<>
    <h1>Candidatures</h1>
    {err && <div role="alert" className="error">{err}</div>}
    <div className="row card">
      <div><label htmlFor="s">Recherche</label><input id="s" value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div><label htmlFor="f">Étape</label><select id="f" value={stage} onChange={e => setStage(e.target.value)}><option value="">Toutes</option>{Object.entries(STAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div><label htmlFor="o">Tri</label><select id="o" value={sort} onChange={e => setSort(e.target.value)}><option value="updatedAt">Dernière modification</option><option value="followUpAt">Relance</option><option value="title">Titre</option></select></div>
      <div><button className={view === 'kanban' ? '' : 'secondary'} onClick={() => setView('kanban')}>Kanban</button> <button className={view === 'liste' ? '' : 'secondary'} onClick={() => setView('liste')}>Liste</button></div>
    </div>
    {apps.length === 0 && <p className="empty card">Aucune candidature. Sauvegardez une offre depuis la page Offres.</p>}
    {view === 'kanban' ? <div className="kanban">{Object.entries(STAGES).map(([k, label]) => <section key={k} className="col" aria-label={label}><h3>{label} ({list.filter(a => a.stage === k).length})</h3>
      {list.filter(a => a.stage === k).map(a => <div key={a.id} className="card"><strong>{a.job.title}</strong><br />{a.job.companyName} {a.job.isDemo && <span className="badge demo">DÉMO</span>}<br />{isLate(a.followUpAt) && ['ENVOYEE', 'ENTRETIEN'].includes(a.stage) && <span className="badge late">Relance en retard</span>}
        <div className="row"><select aria-label={`Étape de ${a.job.title}`} value={a.stage} onChange={e => patch(a.id, { stage: e.target.value })}>{Object.entries(STAGES).map(([s, l]) => <option key={s} value={s}>{l}</option>)}</select><button className="secondary" onClick={() => { setSel(a); setDraft(null); }}>Détails</button></div></div>)}</section>)}</div>
    : <table><thead><tr><th>Offre</th><th>Étape</th><th>Envoi</th><th>Relance</th><th></th></tr></thead><tbody>{list.map(a => <tr key={a.id}><td>{a.job.title} — {a.job.companyName}</td><td>{STAGES[a.stage]}</td><td>{fmt(a.sentAt)}</td><td>{fmt(a.followUpAt)} {isLate(a.followUpAt) && <span className="badge late">retard</span>}</td><td><button className="secondary" onClick={() => { setSel(a); setDraft(null); }}>Détails</button></td></tr>)}</tbody></table>}

    {sel && <section className="card" aria-labelledby="dt"><h2 id="dt">{sel.job.title} — {sel.job.companyName}</h2>
      <label htmlFor="d1">Date d'envoi</label><input id="d1" type="date" defaultValue={toInput(sel.sentAt)} onBlur={e => patch(sel.id, { sentAt: e.target.value || null })} />
      <label htmlFor="d2">Canal</label><input id="d2" defaultValue={sel.channel ?? ''} onBlur={e => patch(sel.id, { channel: e.target.value || null })} />
      <label htmlFor="d3">Date de relance</label><input id="d3" type="date" defaultValue={toInput(sel.followUpAt)} onBlur={e => patch(sel.id, { followUpAt: e.target.value || null })} />
      <label htmlFor="d4">Date d'entretien</label><input id="d4" type="date" defaultValue={toInput(sel.interviewAt)} onBlur={e => patch(sel.id, { interviewAt: e.target.value || null })} />
      <label htmlFor="d5">Prochaine action</label><input id="d5" defaultValue={sel.nextAction ?? ''} onBlur={e => patch(sel.id, { nextAction: e.target.value || null })} />
      <label htmlFor="d6">Notes</label><textarea id="d6" defaultValue={sel.notes} onBlur={e => patch(sel.id, { notes: e.target.value })} />
      <h3>Contacts</h3>{sel.contacts?.length ? <ul>{sel.contacts.map((c: any) => <li key={c.id}>{c.name} {c.email && <>({c.email} — <span className="badge">{c.emailStatus === 'VERIFIED' ? 'vérifié' : c.emailStatus === 'SUGGESTED' ? 'suggéré, non vérifié' : 'saisi manuellement'}</span>{c.emailSource && `, source : ${c.emailSource}`})</>}</li>)}</ul> : <p>Aucun contact.</p>}
      <h3>Relance</h3>
      <button disabled={busy} onClick={genFollow}>{busy ? 'Génération…' : 'Proposer une relance (IA)'}</button>
      {draft && <><label htmlFor="dr">Brouillon (modifiable, à envoyer vous-même)</label><textarea id="dr" rows={8} value={draft.draft} onChange={e => setDraft({ ...draft, draft: e.target.value })} /><div className="row"><button onClick={() => navigator.clipboard.writeText(draft.draft)}>Copier</button><button className="secondary" onClick={confirmSent}>J'ai envoyé cette relance</button></div></>}
      <p><button className="secondary" onClick={() => setSel(null)}>Fermer</button></p></section>}
  </>);
}
