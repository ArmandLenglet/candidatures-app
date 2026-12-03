'use client';
import { useState } from 'react';
import { api } from '@/components/api';

export default function Login() {
  const [pwd, setPwd] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      await api('/api/auth/login', { method: 'POST', json: { password: pwd } });
      // Navigation complète du navigateur : contourne le cache du routeur Next.js (qui pouvait garder la redirection vers /login).
      window.location.href = '/';
      return;
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="card" style={{ maxWidth: 380, margin: '10vh auto' }}>
      <h1>Connexion</h1>
      <label htmlFor="pwd">Mot de passe</label>
      <input id="pwd" type="password" autoComplete="current-password" value={pwd} onChange={e => setPwd(e.target.value)} required />
      {err && <div role="alert" className="error">{err}</div>}
      <p><button disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button></p>
    </form>
  );
}
