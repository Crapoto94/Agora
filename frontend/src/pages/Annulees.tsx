import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Calendar, Users, Building2, FileSpreadsheet, XCircle } from 'lucide-react';
import { getAnnulStats, exportAnnul } from '../api';
import KPICard from '../components/KPICard';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';
import CustomBarChart from '../components/charts/CustomBarChart';
import CustomPieChart from '../components/charts/CustomPieChart';
import CustomLineChart from '../components/charts/CustomLineChart';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
const thisYear = new Date().getFullYear();

export default function Annulees() {
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    getAnnulStats(range)
      .then(setData)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [range]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportAnnul(range);
    } catch {
      setError("Échec de l'export Excel");
    } finally {
      setExporting(false);
    }
  };

  const t = data?.totaux || {};
  const mensuel = (data?.mensuel || []).map((r: any) => ({
    name: `${MOIS[r.mois - 1]} ${r.annee !== thisYear ? r.annee : ''}`.trim(),
    nbEvenements: r.nbEvenements,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <XCircle size={22} className="text-orange-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Manifestations annulées</h1>
            <p className="text-sm text-gray-500">Demandes annulées sur la période</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <DateRangePicker {...range} onChange={setRange} />
          <button
            onClick={handleExport}
            disabled={exporting || !(t.nbEvenements > 0)}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
            title="Exporter le détail au format Excel">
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
            <KPICard label="Événements annulés" value={(t.nbEvenements || 0).toLocaleString('fr')} icon={XCircle} color="bg-orange-600" />
            <KPICard label="Manifestations" value={(t.nbManifestations || 0).toLocaleString('fr')} icon={Calendar} color="bg-orange-500" />
            <KPICard label="Organismes concernés" value={(t.nbOrganismes || 0).toLocaleString('fr')} icon={Users} color="bg-ville" />
            <KPICard label="Heures perdues" value={`${Math.round(t.heuresDemandees || 0).toLocaleString('fr')} h`} icon={Building2} color="bg-purple-600" />
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Évolution mensuelle des annulations</h2>
            {mensuel.length > 0
              ? <CustomLineChart data={mensuel} series={[{ key: 'nbEvenements', label: 'Annulations', color: '#ea580c' }]} />
              : <p className="text-sm text-gray-400">Aucune donnée</p>}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Top 10 organismes annulés</h2>
              {(data.topOrganismes || []).length > 0
                ? <CustomBarChart
                    data={(data.topOrganismes || []).map((o: any) => ({
                      name: (o.organisme?.length > 24 ? o.organisme.substring(0, 24) + '…' : o.organisme) || `#${o.idOrganisme}`,
                      value: o.nbEvenements,
                    }))}
                    layout="vertical" unit=" annul." />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Top 10 salles annulées</h2>
              {(data.topSalles || []).length > 0
                ? <CustomBarChart
                    data={(data.topSalles || []).map((s: any) => ({
                      name: (s.salle?.length > 24 ? s.salle.substring(0, 24) + '…' : s.salle) || `#${s.idSalle}`,
                      value: s.nbEvenements,
                    }))}
                    layout="vertical" unit=" annul." />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par type</h2>
              {(data.parType || []).length > 0
                ? <CustomPieChart data={(data.parType || []).map((ty: any) => ({ name: ty.type, value: ty.nbEvenements }))} unit=" annul." />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par motif</h2>
              {(data.parMotif || []).length > 0
                ? <CustomPieChart data={(data.parMotif || []).map((m: any) => ({ name: m.motif, value: m.nbEvenements }))} unit=" annul." />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Tableau récap top organismes (avec lien vers la fiche) */}
            <div className="card p-0 overflow-hidden">
              <h2 className="font-semibold text-gray-800 px-5 py-3 border-b border-gray-100">Détail top organismes</h2>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="text-left px-4 py-2.5">Organisme</th>
                    <th className="text-right px-4 py-2.5">Manif.</th>
                    <th className="text-right px-4 py-2.5">Annulations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data.topOrganismes || []).map((o: any) => (
                    <tr key={o.idOrganisme} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5">
                        {o.idOrganisme
                          ? <Link to={`/organismes/${o.idOrganisme}`} className="text-ville hover:underline">{o.organisme}</Link>
                          : <span className="text-gray-700">{o.organisme}</span>}
                      </td>
                      <td className="px-4 py-2.5 text-right text-gray-600">{o.nbManifestations}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-orange-700">{o.nbEvenements}</td>
                    </tr>
                  ))}
                  {(data.topOrganismes || []).length === 0 && (
                    <tr><td colSpan={3} className="text-center py-8 text-gray-400">Aucune annulation sur la période</td></tr>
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
