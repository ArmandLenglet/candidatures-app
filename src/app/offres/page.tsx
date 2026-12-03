'use client';
import { useEffect, useState } from 'react';
import { api, fmt } from '@/components/api';

export default function Offres() {
  const [conf, setConf] = useState<any>(null);
  const [q, setQ] = useState({ query: '', location: '', contract: '', experience: '', remote: false, publishedSinceDays: 30 });
  const [res, setRes] = useState<any[]>([]); const [errs, setErrs] = useState<any[]>([]);
  const [saved, setSaved] = useState<any[]>([]); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState({ title: '', companyName: '', location: '', url: '', description: '' });
  const [letter, setLetter] = useState<any>(null); const [tone, setTone] = useState('professionnel'); const [confirmations, setConf2] = useState('');
  const loadSaved = () => api('/api/jobs').then(setSaved).catch(e => setErr(e.message));
  useEffect(() => { api('/api/connectors').then(setConf).catch(e => setErr(e.message)); loadSaved(); }, []);
  const anyConfigured = conf?.connectors.some((c: any) => c.configured);

  async function search(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr(''); setRes([]); setErrs([]);
    try { const body: any = { ...q }; for (const k of ['location', 'contract', 'experience']) if (!body[k]) delete body[k]; const r = await api('/api/jobs/search', { method: 'POST', json: body }); setRes(r.results); setErrs(r.errors); if (!r.results.length) setErr('Aucun résultat pour ces critères.'); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  const save = async (job: any) => { try { await api('/api/jobs', { method: 'POST', json: { title: job.title, companyName: job.companyName, location: job.location, contract: job.contract, description: job.description, url: job.url, source: job.source, publishedAt: job.publishedAt } }); await loadSaved(); } catch (e) { setErr((e as Error).message); } };
  const setStatus = async (id: string, status: string) => { await api(`/api/jobs/${id}`, { method: 'PATCH', json: { status } }); loadSaved(); };
  const del = async (id: string) => { if (confirm('Supprimer cette offre et sa candidature ?')) { await api(`/api/jobs/${id}`, { method: 'DELETE' }); loadSaved(); } };
  async function addManual(e: React.FormEvent) { e.preventDefault(); try { await api('/api/jobs', { method: 'POST', json: manual }); setManual({ title: '', companyName: '', location: '', url: '', description: '' }); loadSaved(); } catch (e) { setErr((e as Error).message); } }
  async function gen(jobId: string) { setBusy(true); setErr(''); try { setLetter(await api('/api/letters', { method: 'POST', json: { jobId, tone, confirmations: confirmations || undefined } })); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } }

  return (<>
    <h1>Offres</h1>
    {err && <div role="alert" className="error">{err}</div>}
    <section className="card"><h2>Recherche</h2>
      {conf && !anyConfigured && <div className="info">Aucun connecteur d'offres n'est configuré : la recherche est indisponible et aucun résultat n'est simulé. Renseignez les variables dans <code>.env</code> (voir README) ou ajoutez une offre manuellement ci-dessous.</div>}
      {conf && <ul>{conf.connectors.map((c: any) => <li key={c.id}>{c.label} : {c.configured ? <span className="badge ok">configuré</span> : <span className="badge">non configuré ({c.requiredEnv.join(', ')})</span>}</li>)}</ul>}
      <form onSubmit={search}>
        <label htmlFor="qq">Métier / mots-clés</label><input id="qq" required value={q.query} onChange={e => setQ({ ...q, query: e.target.value })} />
        <label htmlFor="ql">Lieu</label><input id="ql" value={q.location} onChange={e => setQ({ ...q, location: e.target.value })} />
        <label htmlFor="qc">Type de contrat</label><select id="qc" value={q.contract} onChange={e => setQ({ ...q, contract: e.target.value })}><option value="">Tous</option>{['CDI', 'CDD', 'Interim', 'Stage', 'Alternance'].map(c => <option key={c}>{c}</option>)}</select>
        <label htmlFor="qe">Niveau d'expérience</label><select id="qe" value={q.experience} onChange={e => setQ({ ...q, experience: e.target.value })}><option value="">Tous</option><option>Débutant</option><option>Confirmé</option><option>Senior</option></select>
        <label htmlFor="qd">Publiée depuis</label><select id="qd" value={q.publishedSinceDays} onChange={e => setQ({ ...q, publishedSinceDays: Number(e.target.value) })}>{[1, 7, 14, 30, 90].map(d => <option key={d} value={d}>{d} jour{d > 1 ? 's' : ''}</option>)}</select>
        <label><input type="checkbox" style={{ width: 'auto' }} checked={q.remote} onChange={e => setQ({ ...q, remote: e.target.checked })} /> Télétravail</label>
        <p><button disabled={busy || !anyConfigured}>{busy ? 'Recherche…' : 'Rechercher'}</button></p>
      </form>
      {errs.map((x, i) => <div key={i} role="alert" className="error">{x.connector} : {x.error}</div>)}
      {res.map((r, i) => <article key={i} className="card"><h3>{r.title}</h3><p>{r.companyName} — {r.location ?? 'lieu non précisé'} {r.contract && `— ${r.contract}`}</p><p className="badge">Source : {r.source} · collectée le {fmt(r.collectedAt)}</p> <a href={r.url} target="_blank" rel="noopener noreferrer">Annonce d'origine</a><p><button onClick={() => save(r)}>Sauvegarder</button></p></article>)}
    </section>

    <section className="card"><h2>Ajouter une offre manuellement</h2>
      <form onSubmit={addManual}>
        <label htmlFor="mt">Intitulé</label><input id="mt" required value={manual.title} onChange={e => setManual({ ...manual, title: e.target.value })} />
        <label htmlFor="mc">Entreprise</label><input id="mc" required value={manual.companyName} onChange={e => setManual({ ...manual, companyName: e.target.value })} />
        <label htmlFor="ml">Lieu</label><input id="ml" value={manual.location} onChange={e => setManual({ ...manual, location: e.target.value })} />
        <label htmlFor="mu">Lien</label><input id="mu" type="url" value={manual.url} onChange={e => setManual({ ...manual, url: e.target.value })} />
        <label htmlFor="md">Texte de l'annonce</label><textarea id="md" value={manual.description} onChange={e => setManual({ ...manual, description: e.target.value })} />
        <p><button>Ajouter</button></p>
      </form></section>

    <section className="card"><h2>Offres sauvegardées</h2>
      <div className="row"><label htmlFor="tone">Ton des lettres</label><select id="tone" style={{ width: 'auto' }} value={tone} onChange={e => setTone(e.target.value)}>{['professionnel', 'chaleureux', 'dynamique', 'sobre'].map(t => <option key={t}>{t}</option>)}</select></div>
      <label htmlFor="conf">Précisions à prendre en compte (faits que vous confirmez)</label><textarea id="conf" rows={3} value={confirmations} onChange={e => setConf2(e.target.value)} />
      {saved.length === 0 ? <p className="empty">Aucune offre sauvegardée. Lancez une recherche ou ajoutez-en une.</p> :
        <table><thead><tr><th>Offre</th><th>Source</th><th>Statut</th><th>Actions</th></tr></thead><tbody>
          {saved.map(j => <tr key={j.id}><td>{j.title} — {j.companyName} {j.isDemo && <span className="badge demo">DÉMO</span>}{j.url && <> <a href={j.url} target="_blank" rel="noopener noreferrer">lien</a></>}</td><td>{j.source} · {fmt(j.collectedAt)}</td><td>{j.status}</td>
            <td className="row"><button className="secondary" onClick={() => setStatus(j.id, 'selectionnee')}>Sélectionner</button><button className="secondary" onClick={() => setStatus(j.id, 'ecartee')}>Écarter</button><button disabled={busy} onClick={() => gen(j.id)}>Lettre</button><button className="danger" onClick={() => del(j.id)}>Supprimer</button></td></tr>)}</tbody></table>}
    </section>

    {letter && <section className="card" aria-live="polite"><h2>Lettre de motivation</h2>
      {letter.missing?.missingInfo?.length > 0 && <div className="error"><strong>Informations manquantes à confirmer :</strong><ul>{letter.missing.missingInfo.map((m: string, i: number) => <li key={i}>{m}</li>)}</ul></div>}
      <label htmlFor="lt">Texte (modifiable)</label><textarea id="lt" rows={16} value={letter.content} onChange={e => setLetter({ ...letter, content: e.target.value })} />
      <div className="row"><button onClick={async () => { try { await api(`/api/letters/${letter.id}`, { method: 'PUT', json: { content: letter.content, tone } }); setErr(''); alert('Lettre enregistrée.'); } catch (e) { setErr((e as Error).message); } }}>Enregistrer</button><a className="btn secondary" href={`/api/letters/${letter.id}?format=pdf`}>PDF</a><a className="btn secondary" href={`/api/letters/${letter.id}?format=docx`}>DOCX</a></div>
      <h3>Correspondance avec l'annonce</h3>
      {letter.matching?.length ? <ul>{letter.matching.map((m: any, i: number) => <li key={i}><strong>{m.criterion}</strong> → {m.evidence}</li>)}</ul> : <p>Aucune correspondance identifiée.</p>}
      <h3>Lacunes</h3>
      {letter.missing?.gaps?.length ? <ul>{letter.missing.gaps.map((g: string, i: number) => <li key={i}>{g}</li>)}</ul> : <p>Aucune lacune signalée.</p>}
      <p className="info">Relisez attentivement : le modèle peut se tromper. Ne conservez que des faits exacts.</p>
    </section>}
  </>);
}
