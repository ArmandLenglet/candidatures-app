'use client';
import { useEffect, useState } from 'react';
import { api } from '@/components/api';

export default function Parametres() {
  const [conf, setConf] = useState<any>(null); const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [confirmText, setConfirmText] = useState('');
  useEffect(() => { api('/api/connectors').then(setConf).catch(e => setErr(e.message)); }, []);
  const run = async (fn: () => Promise<any>, ok: string) => { setErr(''); setMsg(''); try { await fn(); setMsg(ok); } catch (e) { setErr((e as Error).message); } };
  return (<>
    <h1>Paramètres</h1>
    {msg && <div role="status" className="info">{msg}</div>}{err && <div role="alert" className="error">{err}</div>}
    <section className="card"><h2>Intégrations</h2>
      {!conf ? <p aria-busy="true">Chargement…</p> : <ul>
        <li>LLM : {conf.llmConfigured ? <span className="badge ok">configuré</span> : <span className="badge late">non configuré (LLM_BASE_URL, LLM_MODEL)</span>}</li>
        {conf.connectors.map((c: any) => <li key={c.id}>{c.label} : {c.configured ? <span className="badge ok">configuré</span> : <span className="badge">non configuré ({c.requiredEnv.join(', ')})</span>}</li>)}</ul>}
      <p>Les clés se définissent uniquement dans le fichier <code>.env</code> (jamais dans l'interface).</p></section>
    <section className="card"><h2>Données de démonstration</h2>
      <p>Ajoute des offres et une entreprise <strong>fictives</strong> marquées « DÉMO ».</p>
      <div className="row"><button onClick={() => run(async () => { const r = await api('/api/demo', { method: 'POST' }); if (!r.created) throw new Error('La démo est déjà chargée.'); }, 'Données de démo ajoutées.')}>Charger la démo</button>
        <button className="secondary" onClick={() => { if (confirm('Retirer les données de démo ?')) run(() => api('/api/demo', { method: 'DELETE' }), 'Démo supprimée.'); }}>Retirer la démo</button></div></section>
    <section className="card"><h2>Données personnelles</h2>
      <p><a className="btn" href="/api/privacy/export">Exporter mes données (JSON)</a></p>
      <label htmlFor="del">Pour tout supprimer définitivement, tapez SUPPRIMER</label><input id="del" value={confirmText} onChange={e => setConfirmText(e.target.value)} />
      <p><button className="danger" disabled={confirmText !== 'SUPPRIMER'} onClick={() => run(async () => { await api('/api/privacy/delete', { method: 'POST', json: { confirm: confirmText } }); setConfirmText(''); }, 'Toutes les données ont été supprimées.')}>Supprimer toutes mes données</button></p></section>
  </>);
}
