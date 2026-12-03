'use client';
import { useEffect, useState } from 'react';
import { api, fmt } from '@/components/api';

const LIST = [['skills', 'Compétences'], ['sectors', 'Secteurs'], ['targetRoles', 'Métiers visés'], ['locations', 'Zones géographiques']] as const;

export default function Profil() {
  const [p, setP] = useState<any>(null); const [a, setA] = useState<any>(null);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState('');
  const load = () => api('/api/profile').then(x => { setP(x); setA(x.analysis); }).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const run = async (k: string, fn: () => Promise<void>, ok: string) => { setBusy(k); setErr(''); setMsg(''); try { await fn(); setMsg(ok); } catch (e) { setErr((e as Error).message); } finally { setBusy(''); } };
  if (!p) return <p aria-busy="true">Chargement…</p>;
  const set = (k: string, v: string) => setP({ ...p, [k]: v });
  return (<>
    <h1>Profil</h1>
    {msg && <div role="status" className="info">{msg}</div>}{err && <div role="alert" className="error">{err}</div>}
    <section className="card"><h2>Informations</h2>
      {(['fullName', 'email', 'phone', 'linkedinUrl'] as const).map(k => <div key={k}><label htmlFor={k}>{{ fullName: 'Nom complet', email: 'E-mail', phone: 'Téléphone', linkedinUrl: 'URL LinkedIn (optionnelle)' }[k]}</label><input id={k} value={p[k]} onChange={e => set(k, e.target.value)} /></div>)}
      <p className="info">LinkedIn n'est pas lu automatiquement (accès protégé par connexion). Importez votre CV ou copiez-collez les informations de votre profil dans la zone ci-dessous.</p>
      <p>Source : {p.source} — dernière mise à jour : {fmt(p.updatedAt)}</p>
    </section>
    <section className="card"><h2>CV</h2>
      <label htmlFor="file">Importer un CV (PDF ou DOCX, 5 Mo max)</label>
      <input id="file" type="file" accept=".pdf,.docx" onChange={e => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append('file', f); run('cv', async () => { const r = await fetch('/api/profile/cv', { method: 'POST', body: fd }); const d = await r.json(); if (!r.ok) throw new Error(d.error); await load(); }, 'CV importé.'); }} />
      {p.cvFilePath && <p><a href="/api/profile/cv">Télécharger le CV importé</a></p>}
      <label htmlFor="cvText">Ou coller le texte du CV / du profil LinkedIn</label>
      <textarea id="cvText" value={p.cvText} onChange={e => set('cvText', e.target.value)} rows={10} />
      <p className="row"><button disabled={!!busy} onClick={() => run('save', async () => { await api('/api/profile', { method: 'PUT', json: { fullName: p.fullName, email: p.email, phone: p.phone, linkedinUrl: p.linkedinUrl, cvText: p.cvText, source: p.cvFilePath ? p.source : 'texte collé' } }); await load(); }, 'Profil enregistré.')}>Enregistrer</button>
        <button disabled={!!busy} className="secondary" onClick={() => run('an', async () => { await api('/api/profile', { method: 'PUT', json: { cvText: p.cvText } }); const r = await api('/api/profile/analyze', { method: 'POST' }); setA(r.analysis); await load(); }, 'Analyse terminée : relisez et corrigez avant de valider.')}>{busy === 'an' ? 'Analyse en cours…' : 'Analyser le CV'}</button></p>
    </section>
    {a && <section className="card"><h2>Analyse {p.analysisValidated ? <span className="badge ok">validée</span> : <span className="badge late">à valider</span>}</h2>
      {LIST.map(([k, label]) => <div key={k}><label htmlFor={`a-${k}`}>{label} (une par ligne)</label><textarea id={`a-${k}`} rows={4} value={(a[k] ?? []).join('\n')} onChange={e => setA({ ...a, [k]: e.target.value.split('\n').map((s: string) => s.trim()).filter(Boolean) })} /></div>)}
      <label htmlFor="exp">Expériences (JSON modifiable)</label>
      <textarea id="exp" rows={8} defaultValue={JSON.stringify(a.experiences, null, 2)} onBlur={e => { try { setA({ ...a, experiences: JSON.parse(e.target.value) }); } catch { setErr('JSON des expériences invalide.'); } }} />
      <label htmlFor="edu">Formations (JSON modifiable)</label>
      <textarea id="edu" rows={5} defaultValue={JSON.stringify(a.education, null, 2)} onBlur={e => { try { setA({ ...a, education: JSON.parse(e.target.value) }); } catch { setErr('JSON des formations invalide.'); } }} />
      <p><button disabled={!!busy} onClick={() => run('val', async () => { await api('/api/profile/analyze', { method: 'PUT', json: { analysis: a } }); await load(); }, 'Analyse validée. Elle sera utilisée pour les lettres.')}>Valider l'analyse</button></p>
    </section>}
  </>);
}
