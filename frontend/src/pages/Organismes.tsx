import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight, FileSpreadsheet } from 'lucide-react';
import { getOrganismes, exportOrganismes } from '../api';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';

const thisYear = new Date().getFullYear();
const PAGE = 50;

export default function Organismes() {
  const navigate = useNavigate();
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setOffset(0); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleExport = async () => {
    setExporting(true);
    setError('');
    try {
      await exportOrganismes(range, debouncedSearch);
    } catch (e: any) {
      setError("Échec de l'export Excel");
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    getOrganismes({ ...range, search: debouncedSearch, limit: PAGE, offset })
      .then((r: any) => { setRows(r.rows); setTotal(r.total); })
      .catch((e: any) => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [range, debouncedSearch, offset]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Organismes</h1>
          <p className="text-sm text-gray-500">{total.toLocaleString('fr')} organisme(s) ayant des réservations sur la période</p>
        </div>
        <DateRangePicker {...range} onChange={setRange} />
      </div>

      {/* Recherche + export */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un organisme…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 w-full"
          />
        </div>
        <button
          onClick={handleExport}
          disabled={exporting || total === 0}
          className="btn-secondary flex items-center gap-2 disabled:opacity-50 sm:ml-auto"
          title="Exporter la liste filtrée au format Excel">
          <FileSpreadsheet size={15} className="text-green-700" />
          {exporting ? 'Export…' : 'Exporter Excel'}
        </button>
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}

      {!loading && (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-5 py-3">Organisme</th>
                <th className="text-right px-4 py-3">Manifestations</th>
                <th className="text-right px-4 py-3 hidden md:table-cell">Événements</th>
                <th className="text-right px-4 py-3 hidden lg:table-cell">Heures</th>
                <th className="text-right px-4 py-3 hidden xl:table-cell">Dernière résa</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((r: any) => (
                <tr key={r.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/organismes/${r.id}`)}>
                  <td className="px-5 py-3">
                    <span className="font-medium text-gray-900 truncate block max-w-xs">{r.nom}</span>
                    {r.ville && <span className="text-xs text-gray-400">{r.ville}</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{r.nbManifestations.toLocaleString('fr')}</td>
                  <td className="px-4 py-3 text-right text-gray-600 hidden md:table-cell">{r.nbEvenements.toLocaleString('fr')}</td>
                  <td className="px-4 py-3 text-right text-gray-600 hidden lg:table-cell">{Math.round(r.heures || 0)} h</td>
                  <td className="px-4 py-3 text-right text-gray-400 text-xs hidden xl:table-cell">
                    {r.derniereReservation ? new Date(r.derniereReservation).toLocaleDateString('fr-FR') : '—'}
                  </td>
                  <td className="px-4 py-3 text-right"><ChevronRight size={15} className="text-gray-300 inline" /></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">Aucun résultat</td></tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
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
