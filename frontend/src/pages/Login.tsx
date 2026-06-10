import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Activity, LogIn } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import ErrorBox from '../components/ErrorBox';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Connexion impossible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-6 text-ville">
          <Activity size={26} />
          <span className="font-bold text-2xl tracking-tight">AGORA Stats</span>
        </div>

        <form onSubmit={submit} className="card space-y-4">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Connexion</h1>
            <p className="text-sm text-gray-500">Accès réservé — Ville d'Ivry-sur-Seine</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Identifiant</label>
            <input
              type="text" autoFocus autoComplete="username"
              className="input w-full" value={username}
              onChange={e => setUsername(e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mot de passe</label>
            <input
              type="password" autoComplete="current-password"
              className="input w-full" value={password}
              onChange={e => setPassword(e.target.value)} />
          </div>

          {error && <ErrorBox message={error} />}

          <button
            type="submit" disabled={loading || !username || !password}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
            <LogIn size={16} />
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}
