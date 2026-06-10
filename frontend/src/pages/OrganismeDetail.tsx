import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar, Building2, FileSpreadsheet } from 'lucide-react';
import { getOrganismeStats, getOrganismeReservations, exportOrganismeReservations } from '../api';
import KPICard from '../components/KPICard';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';
import CustomBarChart from '../components/charts/CustomBarChart';
import CustomPieChart from '../components/charts/CustomPieChart';
import CustomLineChart from '../components/charts/CustomLineChart';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
const thisYear = new Date().getFullYear();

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

export default function OrganismeDetail() {
  const { id } = useParams<{ id: string }>();
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [data, setData] = useState<any>(null);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    Promise.all([
      getOrganismeStats(parseInt(id), range),
      getOrganismeReservations(parseInt(id), range),
    ])
      .then(([stats, resa]) => { setData(stats); setReservations(resa); })
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [id, range]);

  const handleExport = async () => {
    if (!id) return;
    setExporting(true);
    try {
      await exportOrganismeReservations(parseInt(id), range);
    } catch {
      setError("Échec de l'export Excel");
    } finally {
      setExporting(false);
    }
  };

  const mensuel = (data?.mensuel || []).map((r: any) => ({
    name: `${MOIS[r.mois - 1]} ${r.annee !== thisYear ? r.annee : ''}`.trim(),
    nbEvenements: r.nbEvenements,
    heures: r.heures,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/organismes" className="text-gray-400 hover:text-gray-700">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{data?.stats?.nom || `Organisme #${id}`}</h1>
          {data?.stats?.ville && <p className="text-sm text-gray-500">{data.stats.ville}</p>}
        </div>
        <div className="flex items-center gap-2">
          <DateRangePicker {...range} onChange={setRange} />
          <button
            onClick={handleExport}
            disabled={exporting || reservations.length === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
            title="Exporter les réservations au format Excel">
            <FileSpreadsheet size={15} className="text-green-700" />
            {exporting ? 'Export…' : 'Excel'}
          </button>
        </div>
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}

      {!loading && data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard label="Manifestations" value={data.stats?.nbManifestations?.toLocaleString('fr') || '0'} icon={Calendar} />
            <KPICard label="Événements" value={data.stats?.nbEvenements?.toLocaleString('fr') || '0'} icon={Calendar} color="bg-blue-500" />
            <KPICard label="Heures réservées" value={`${Math.round(data.stats?.heures || 0).toLocaleString('fr')} h`} icon={Clock} color="bg-emerald-600" />
            <KPICard label="Salles utilisées" value={data.stats?.nbSalles || '0'} icon={Building2} color="bg-purple-600" />
          </div>

          {data?.stats?.adresse && (
            <div className="card text-sm text-gray-600 space-y-1">
              {data.stats.adresse && <p><strong>Adresse :</strong> {data.stats.adresse}</p>}
              {data.stats.email && <p><strong>Email :</strong> {data.stats.email}</p>}
              {data.stats.tel && <p><strong>Tél :</strong> {data.stats.tel}</p>}
            </div>
          )}

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Évolution mensuelle</h2>
            <CustomLineChart data={mensuel} series={[{ key: 'nbEvenements', label: 'Événements', color: '#003189' }, { key: 'heures', label: 'Heures', color: '#10b981' }]} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Salles utilisées</h2>
              {(data.parSalle || []).length > 0
                ? <CustomBarChart data={(data.parSalle || []).map((s: any) => ({ name: s.salle?.substring(0, 22) + (s.salle?.length > 22 ? '…' : '') || `#${s.idSalle}`, value: s.nbEvenements }))} layout="vertical" unit=" evt" />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par type</h2>
              {(data.parType || []).length > 0
                ? <CustomPieChart data={(data.parType || []).map((t: any) => ({ name: t.type, value: t.nbManifestations }))} unit=" manif" />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
          </div>

          {/* Toutes les réservations (tous états) */}
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">
                Réservations <span className="text-gray-400 font-normal text-sm">(tous états — {reservations.length})</span>
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[760px]">
                <thead className="bg-gray-50 text-gray-500 uppercase tracking-wide">
                  <tr>
                    <th className="text-left px-4 py-2.5">Libellé</th>
                    <th className="text-left px-4 py-2.5">Salle</th>
                    <th className="text-left px-4 py-2.5">Début</th>
                    <th className="text-left px-4 py-2.5">Fin</th>
                    <th className="text-right px-4 py-2.5">Durée</th>
                    <th className="text-left px-4 py-2.5">Statut</th>
                    <th className="text-left px-4 py-2.5">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {reservations.map((r: any) => (
                    <tr key={`${r.idEvent}-${r.idSalle}`} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-800 max-w-[220px] truncate">{r.libelle || '—'}</td>
                      <td className="px-4 py-2.5 text-gray-600">{r.salle || '—'}</td>
                      <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{fmt(r.dateDebut)}</td>
                      <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{fmt(r.dateFin)}</td>
                      <td className="px-4 py-2.5 text-right font-medium">{fmtDuree(r.dureeMinutes)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`badge ${STATUT_COLORS[r.idStatut] || 'bg-gray-100 text-gray-500'}`}>{r.statut}</span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-500 max-w-[140px] truncate">{r.typeManif}</td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-8 text-gray-400">Aucune réservation sur la période</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
