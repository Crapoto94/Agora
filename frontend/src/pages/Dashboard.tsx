import React, { useEffect, useState } from 'react';
import { Calendar, Building2, Users, Clock, BarChart3, TrendingUp } from 'lucide-react';
import { getDashboard } from '../api';
import KPICard from '../components/KPICard';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';
import CustomBarChart from '../components/charts/CustomBarChart';
import CustomPieChart from '../components/charts/CustomPieChart';
import CustomLineChart from '../components/charts/CustomLineChart';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
const JOURS_FR: Record<string,string> = {
  Monday:'Lun', Tuesday:'Mar', Wednesday:'Mer', Thursday:'Jeu',
  Friday:'Ven', Saturday:'Sam', Sunday:'Dim',
};

const thisYear = new Date().getFullYear();

export default function Dashboard() {
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getDashboard(range)
      .then(setData)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [range]);

  const tendance = (data?.tendanceMensuelle || []).map((r: any) => ({
    name: `${MOIS[r.mois - 1]} ${r.annee !== thisYear ? r.annee : ''}`.trim(),
    nbEvenements: r.nbEvenements,
    heures: r.heures,
  }));

  const topSalles = (data?.topSalles || []).map((r: any) => ({
    name: r.salle.length > 22 ? r.salle.substring(0, 22) + '…' : r.salle,
    value: r.nbEvenements,
  }));

  const topOrg = (data?.topOrganismes || []).slice(0, 10).map((r: any) => ({
    name: r.organisme.length > 22 ? r.organisme.substring(0, 22) + '…' : r.organisme,
    value: r.nbManifestations,
  }));

  const parType = (data?.parType || []).slice(0, 8).map((r: any) => ({
    name: r.type,
    value: r.nbManifestations,
  }));

  const parJour = (data?.parJour || []).map((r: any) => ({
    name: JOURS_FR[r.jour] || r.jour.substring(0, 3),
    value: r.nbEvenements,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm text-gray-500">Statistiques d'occupation des salles</p>
        </div>
        <DateRangePicker {...range} onChange={setRange} />
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}

      {!loading && data && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <KPICard label="Événements" value={data.totaux?.nbEvenements?.toLocaleString('fr') || '—'} icon={Calendar} />
            <KPICard label="Manifestations" value={data.totaux?.nbManifestations?.toLocaleString('fr') || '—'} icon={BarChart3} color="bg-blue-500" />
            <KPICard label="Heures occupées" value={`${Math.round(data.totaux?.heuresTotal || 0).toLocaleString('fr')} h`} icon={Clock} color="bg-emerald-600" />
            <KPICard label="Durée moyenne" value={`${data.totaux?.dureeMoyenneH || '—'} h`} icon={TrendingUp} color="bg-amber-500" />
            <KPICard label="Salles utilisées" value={data.totaux?.nbSalles || '—'} icon={Building2} color="bg-purple-600" />
            <KPICard label="Organismes" value={data.totaux?.nbOrganismes?.toLocaleString('fr') || '—'} icon={Users} color="bg-rose-500" />
          </div>

          {/* Tendance mensuelle */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Évolution mensuelle</h2>
            <CustomLineChart
              data={tendance}
              series={[
                { key: 'nbEvenements', label: 'Événements', color: '#003189' },
                { key: 'heures', label: 'Heures', color: '#10b981' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Top salles */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Top 10 salles</h2>
              <CustomBarChart data={topSalles} layout="vertical" unit=" evt" />
            </div>

            {/* Top organismes */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Top 10 organismes</h2>
              <CustomBarChart data={topOrg} layout="vertical" unit=" manif" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Répartition par type */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par type d'événement</h2>
              <CustomPieChart data={parType} unit=" manif" />
            </div>

            {/* Répartition par jour */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par jour de la semaine</h2>
              <CustomBarChart data={parJour} unit=" evt" />
            </div>
          </div>

          {/* Statuts */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Répartition par statut</h2>
            <div className="flex flex-wrap gap-3">
              {(data?.parStatut || []).map((s: any) => {
                const colors: Record<number, string> = { 1: 'bg-gray-100 text-gray-600', 2: 'bg-red-100 text-red-700', 3: 'bg-yellow-100 text-yellow-700', 4: 'bg-blue-100 text-blue-700', 5: 'bg-green-100 text-green-700', 6: 'bg-orange-100 text-orange-700' };
                const cls = colors[s.idStatut] || 'bg-gray-100 text-gray-600';
                return (
                  <div key={s.idStatut} className={`badge ${cls} text-sm px-3 py-1`}>
                    {s.statut} : <strong className="ml-1">{s.nbEvenements.toLocaleString('fr')}</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
