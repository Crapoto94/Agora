import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar, Building2, Timer } from 'lucide-react';
import { getOrganismeStats } from '../api';
import KPICard from '../components/KPICard';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';
import CustomBarChart from '../components/charts/CustomBarChart';
import CustomPieChart from '../components/charts/CustomPieChart';
import CustomLineChart from '../components/charts/CustomLineChart';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
const thisYear = new Date().getFullYear();

export default function OrganismeDetail() {
  const { id } = useParams<{ id: string }>();
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    getOrganismeStats(parseInt(id), range)
      .then(setData)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [id, range]);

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
        <DateRangePicker {...range} onChange={setRange} />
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
        </>
      )}
    </div>
  );
}
