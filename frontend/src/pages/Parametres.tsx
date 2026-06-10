import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, Database, RefreshCw } from 'lucide-react';
import { getDbConfig, saveDbConfig, testDbConfig } from '../api';
import ErrorBox from '../components/ErrorBox';

interface DbCfg { server: string; port: string; database: string; user: string; password: string; }

export default function Parametres() {
  const [cfg, setCfg] = useState<DbCfg>({ server: '', port: '1433', database: '', user: '', password: '' });
  const [status, setStatus] = useState<{ ok?: boolean; message?: string; error?: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDbConfig().then((c: any) => setCfg(prev => ({ ...prev, server: c.server || '', port: String(c.port || 1433), database: c.database || '', user: c.user || '' }))).catch(() => {});
  }, []);

  const set = (k: keyof DbCfg, v: string) => setCfg(prev => ({ ...prev, [k]: v }));

  const handleTest = async () => {
    setTesting(true);
    setStatus(null);
    try {
      const r = await testDbConfig(cfg);
      setStatus({ ok: true, message: `Connexion réussie — Base : ${r.dbname}` });
    } catch (e: any) {
      setStatus({ ok: false, error: e.response?.data?.error || e.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const r = await saveDbConfig(cfg);
      setStatus({ ok: true, message: r.message });
    } catch (e: any) {
      setStatus({ ok: false, error: e.response?.data?.error || e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Paramétrage</h1>
        <p className="text-sm text-gray-500">Configuration de la connexion à la base de données SQL Server</p>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center gap-2 text-ville font-semibold">
          <Database size={18} />
          <span>Connexion SQL Server</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Serveur (instance)</label>
            <input type="text" className="input w-full font-mono text-xs"
              placeholder="serveur\instance" value={cfg.server}
              onChange={e => set('server', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Port</label>
            <input type="number" className="input w-full" value={cfg.port}
              onChange={e => set('port', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Base de données</label>
          <input type="text" className="input w-full" value={cfg.database}
            onChange={e => set('database', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Utilisateur</label>
            <input type="text" className="input w-full" value={cfg.user}
              onChange={e => set('user', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mot de passe</label>
            <input type="password" className="input w-full" value={cfg.password}
              onChange={e => set('password', e.target.value)}
              placeholder="(laisser vide pour ne pas changer)" />
          </div>
        </div>

        {status && (
          status.ok
            ? <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3 text-sm"><CheckCircle size={16} />{status.message}</div>
            : <ErrorBox message={status.error || 'Erreur inconnue'} />
        )}

        <div className="flex gap-3 pt-1">
          <button className="btn-secondary flex items-center gap-2" onClick={handleTest} disabled={testing}>
            <RefreshCw size={14} className={testing ? 'animate-spin' : ''} />
            Tester la connexion
          </button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Sauvegarde…' : 'Sauvegarder et appliquer'}
          </button>
        </div>
      </div>

      <div className="card text-xs text-gray-500 space-y-1">
        <p><strong>Note :</strong> Les paramètres sont stockés dans un fichier <code className="bg-gray-100 px-1 rounded">db-config.json</code> côté serveur (non committé dans git).</p>
        <p>Ils prennent priorité sur les variables d'environnement <code className="bg-gray-100 px-1 rounded">.env</code>.</p>
        <p>Après sauvegarde, le pool de connexion est réinitialisé automatiquement.</p>
      </div>
    </div>
  );
}
