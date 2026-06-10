import React, { useEffect, useState } from 'react';
import { getReservations, getEtats, getSalles, getTypes } from '../api';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';

const thisYear = new Date().getFullYear();
const PAGE = 100;

const STATUT_COLORS: Record<number, string> = {
  1: 'bg-gray-100 text-gray-500',
  2: 'bg-red-100 text-red-700',
  3: 'bg-yellow-100 text-yellow-700',
  4: 'bg-blue-100 text-blue-700',
  5: 'bg-green-100 text-green-700',
  6: 'bg-orange-100 text-orange-700',
};

function fmt(d: string | null) {
  if (!d) return '—';
  const dt = new Date(d);
  return `${dt.toLocaleDateString('fr-FR')} ${dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

function fmtDuree(min: number) {
  if (!min || min <= 0) return '—';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h${m > 0 ? m.toString().padStart(2, '0') : ''}` : `${m}min`;
}

export default function Reservations() {
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [filters, setFilters] = useState({ idSalle: '', idOrganisme: '', idStatut: '', idType: '' });
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [salles, setSalles] = useState<any[]>([]);
  const [etats, setEtats] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([getSalles(), getEtats(), getTypes()])
      .then(([s, e, t]) => { setSalles(s); setEtats(e); setTypes(t); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    getReservations({ ...range, ...filters, limit: PAGE, offset })
      .then((r: any) => { setRows(r.rows); setTotal(r.total); })
      .catch((e: any) => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [range, filters, offset]);

  const setFilter = (k: string, v: string) => { setFilters(f => ({ ...f, [k]: v })); setOffset(0); };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Réservations</h1>
          <p className="text-sm text-gray-500">{total.toLocaleString('fr')} réservation(s) sur la période</p>
        </div>
        <DateRangePicker {...range} onChange={r => { setRange(r); setOffset(0); }} />
      </div>

      {/* Filtres */}
      <div className="card py-3 flex flex-wrap gap-3">
        <select className="select text-xs" value={filters.idSalle} onChange={e => setFilter('idSalle', e.target.value)}>
          <option value="">Toutes les salles</option>
          {salles.filter(s => s.libelle).map((s: any) => <option key={s.id} value={s.id}>{s.libelle}</option>)}
        </select>
        <select className="select text-xs" value={filters.idStatut} onChange={e => setFilter('idStatut', e.target.value)}>
          <option value="">Tous les statuts</option>
          {etats.map((e: any) => <option key={e.id} value={e.id}>{e.libelle}</option>)}
        </select>
        <select className="select text-xs" value={filters.idType} onChange={e => setFilter('idType', e.target.value)}>
          <option value="">Tous les types</option>
          {types.map((t: any) => <option key={t.id} value={t.id}>{t.libelle}</option>)}
        </select>
        {Object.values(filters).some(Boolean) && (
          <button className="btn-secondary text-xs py-1" onClick={() => { setFilters({ idSalle: '', idOrganisme: '', idStatut: '', idType: '' }); setOffset(0); }}>
            Réinitialiser
          </button>
        )}
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}

      {!loading && (
        <div className="card p-0 overflow-hidden overflow-x-auto">
          <table className="w-full text-xs min-w-[800px]">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">Libellé / Manifestation</th>
                <th className="text-left px-4 py-3">Salle</th>
                <th className="text-left px-4 py-3">Organisme</th>
                <th className="text-left px-4 py-3">Début</th>
                <th className="text-left px-4 py-3">Fin</th>
                <th className="text-right px-4 py-3">Durée</th>
                <th className="text-left px-4 py-3">Statut</th>
                <th className="text-left px-4 py-3">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((r: any) => (
                <tr key={`${r.idEvent}-${r.idSalle}`} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-800 max-w-[200px] truncate">{r.libelle || '—'}</td>
                  <td className="px-4 py-2.5 text-gray-600">{r.salle || '—'}</td>
                  <td className="px-4 py-2.5 text-gray-600 max-w-[160px] truncate">{r.organisme || '—'}</td>
                  <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{fmt(r.dateDebut)}</td>
                  <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{fmt(r.dateFin)}</td>
                  <td className="px-4 py-2.5 text-right font-medium">{fmtDuree(r.dureeMinutes)}</td>
                  <td className="px-4 py-2.5">
                    <span className={`badge ${STATUT_COLORS[r.idStatut] || 'bg-gray-100 text-gray-500'}`}>{r.statut}</span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-500 max-w-[120px] truncate">{r.typeManif}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">Aucune réservation</td></tr>
              )}
            </tbody>
          </table>

          {total > PAGE && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 text-sm">
              <span className="text-gray-500">{offset + 1}–{Math.min(offset + PAGE, total)} sur {total.toLocaleString('fr')}</span>
              <div className="flex gap-2">
                <button className="btn-secondary py-1" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>← Préc.</button>
                <button className="btn-secondary py-1" disabled={offset + PAGE >= total} onClick={() => setOffset(offset + PAGE)}>Suiv. →</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
