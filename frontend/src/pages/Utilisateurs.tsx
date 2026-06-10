import React, { useEffect, useState } from 'react';
import { UserPlus, Shield, User as UserIcon, Trash2, Pencil, KeyRound, CheckCircle, X } from 'lucide-react';
import { getUsers, createUser, updateUser, deleteUser, changePassword } from '../api';
import { useAuth } from '../auth/AuthContext';
import ErrorBox from '../components/ErrorBox';
import Spinner from '../components/Spinner';

interface Row {
  id: string;
  username: string;
  displayName: string;
  role: 'admin' | 'user';
  active: boolean;
}

const emptyForm = { username: '', displayName: '', role: 'user', password: '' };

export default function Utilisateurs() {
  const { user: me } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Formulaire création / édition
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [formError, setFormError] = useState('');

  // Changement de mon mot de passe
  const [pwd, setPwd] = useState({ current: '', next: '' });
  const [pwdMsg, setPwdMsg] = useState<{ ok?: boolean; text: string } | null>(null);

  const load = () => {
    setLoading(true);
    getUsers()
      .then(setRows)
      .catch((e: any) => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const flash = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(''), 3000); };

  const startCreate = () => { setEditing(null); setForm(emptyForm); setFormError(''); };
  const startEdit = (r: Row) => {
    setEditing(r);
    setForm({ username: r.username, displayName: r.displayName, role: r.role, password: '' });
    setFormError('');
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editing) {
        await updateUser(editing.id, {
          displayName: form.displayName,
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
        });
        flash('Utilisateur mis à jour');
      } else {
        await createUser(form);
        flash('Utilisateur créé');
      }
      startCreate();
      load();
    } catch (err: any) {
      setFormError(err.response?.data?.error || err.message);
    }
  };

  const toggleActive = async (r: Row) => {
    try {
      await updateUser(r.id, { active: !r.active });
      load();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`Supprimer le compte « ${r.username} » ?`)) return;
    try {
      await deleteUser(r.id);
      flash('Utilisateur supprimé');
      load();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const submitPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    try {
      await changePassword(pwd.current, pwd.next);
      setPwd({ current: '', next: '' });
      setPwdMsg({ ok: true, text: 'Mot de passe mis à jour' });
    } catch (err: any) {
      setPwdMsg({ ok: false, text: err.response?.data?.error || err.message });
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Utilisateurs</h1>
        <p className="text-sm text-gray-500">Gestion des comptes locaux et des accès</p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3 text-sm">
          <CheckCircle size={16} />{notice}
        </div>
      )}
      {error && <ErrorBox message={error} />}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Liste */}
        <div className="md:col-span-2 card p-0 overflow-hidden">
          {loading ? <Spinner /> : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left px-4 py-2.5">Identifiant</th>
                  <th className="text-left px-4 py-2.5">Rôle</th>
                  <th className="text-left px-4 py-2.5">État</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-gray-900">{r.username}</div>
                      <div className="text-xs text-gray-400">{r.displayName}</div>
                    </td>
                    <td className="px-4 py-2.5">
                      {r.role === 'admin'
                        ? <span className="badge bg-ville/10 text-ville"><Shield size={12} className="mr-1" />Admin</span>
                        : <span className="badge bg-gray-100 text-gray-600"><UserIcon size={12} className="mr-1" />Utilisateur</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <button onClick={() => toggleActive(r)} disabled={r.id === me?.id}
                        className={`badge ${r.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'} ${r.id === me?.id ? 'opacity-60 cursor-default' : 'cursor-pointer'}`}>
                        {r.active ? 'Actif' : 'Désactivé'}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button onClick={() => startEdit(r)} className="p-1.5 text-gray-400 hover:text-ville" title="Modifier">
                        <Pencil size={15} />
                      </button>
                      {r.id !== me?.id && (
                        <button onClick={() => remove(r)} className="p-1.5 text-gray-400 hover:text-red-600" title="Supprimer">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Aucun utilisateur</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Formulaire création / édition */}
        <form onSubmit={submitForm} className="card space-y-3 h-fit">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-ville font-semibold">
              <UserPlus size={16} />
              <span>{editing ? 'Modifier' : 'Nouveau compte'}</span>
            </div>
            {editing && (
              <button type="button" onClick={startCreate} className="text-gray-400 hover:text-gray-700" title="Annuler">
                <X size={16} />
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Identifiant</label>
            <input type="text" className="input w-full disabled:bg-gray-100" value={form.username}
              disabled={!!editing}
              onChange={e => setForm({ ...form, username: e.target.value })} />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Nom affiché</label>
            <input type="text" className="input w-full" value={form.displayName}
              onChange={e => setForm({ ...form, displayName: e.target.value })} />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Rôle</label>
            <select className="select w-full" value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Mot de passe {editing && <span className="text-gray-400">(laisser vide pour ne pas changer)</span>}
            </label>
            <input type="password" className="input w-full" value={form.password} autoComplete="new-password"
              onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>

          {formError && <ErrorBox message={formError} />}

          <button type="submit" className="btn-primary w-full">
            {editing ? 'Enregistrer' : 'Créer le compte'}
          </button>
        </form>
      </div>

      {/* Mon mot de passe */}
      <form onSubmit={submitPwd} className="card space-y-3 max-w-md">
        <div className="flex items-center gap-2 text-ville font-semibold">
          <KeyRound size={16} />
          <span>Changer mon mot de passe</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Actuel</label>
            <input type="password" className="input w-full" value={pwd.current} autoComplete="current-password"
              onChange={e => setPwd({ ...pwd, current: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Nouveau</label>
            <input type="password" className="input w-full" value={pwd.next} autoComplete="new-password"
              onChange={e => setPwd({ ...pwd, next: e.target.value })} />
          </div>
        </div>
        {pwdMsg && (pwdMsg.ok
          ? <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3 text-sm"><CheckCircle size={16} />{pwdMsg.text}</div>
          : <ErrorBox message={pwdMsg.text} />)}
        <button type="submit" className="btn-secondary" disabled={!pwd.current || !pwd.next}>
          Mettre à jour
        </button>
      </form>
    </div>
  );
}
