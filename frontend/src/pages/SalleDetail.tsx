import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar, Users, Timer } from 'lucide-react';
import { getSalleStats, getSalles } from '../api';
import KPICard from '../components/KPICard';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';
import CustomBarChart from '../components/charts/CustomBarChart';
import CustomPieChart from '../components/charts/CustomPieChart';
import CustomLineChart from '../components/charts/CustomLineChart';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
const thisYear = new Date().getFullYear();

export default function SalleDetail() {
  const { id } = useParams<{ id: string }>();
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [data, setData] = useState<any>(null);
  const [salleName, setSalleName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getSalles().then((salles: any[]) => {
      const s = salles.find((x: any) => x.id === parseInt(id!));
      setSalleName(s?.libelle || `Salle #${id}`);
    }).catch(() => {});
  }, [id]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    getSalleStats(parseInt(id), range)
      .then(setData)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [id, range]);

  const mensuel = (data?.mensuel || []).map((r: any) => ({
    name: `${MOIS[r.mois - 1]} ${r.annee !== thisYear ? r.annee : ''}`.trim(),
    nbEvenements: r.nbEvenements,
    heures: r.heuresOccupees,
  }));

  const topOrg = (data?.topOrganismes || []).map((r: any) => ({
    name: r.organisme?.length > 22 ? r.organisme.substring(0, 22) + '…' : (r.organisme || 'Non renseigné'),
    value: r.nbEvenements,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/salles" className="text-gray-400 hover:text-gray-700">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{salleName}</h1>
          <p className="text-sm text-gray-500">Analyse détaillée d'occupation</p>
        </div>
        <DateRangePicker {...range} onChange={setRange} />
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}

      {!loading && data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard label="Événements" value={data.stats?.nbEvenements?.toLocaleString('fr') || '0'} icon={Calendar} />
            <KPICard label="Manifestations" value={data.stats?.nbManifestations?.toLocaleString('fr') || '0'} icon={Users} color="bg-blue-500" />
            <KPICard label="Heures occupées" value={`${Math.round(data.stats?.heuresOccupees || 0).toLocaleString('fr')} h`} icon={Clock} color="bg-emerald-600" />
            <KPICard label="Durée moyenne" value={`${data.stats?.dureeMoyenneH || '—'} h`} icon={Timer} color="bg-amber-500" />
          </div>

          {/* Évolution mensuelle */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Évolution mensuelle</h2>
            <CustomLineChart
              data={mensuel}
              series={[
                { key: 'nbEvenements', label: 'Événements', color: '#003189' },
                { key: 'heures', label: 'Heures', color: '#10b981' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Top organismes */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Top organismes utilisateurs</h2>
              {topOrg.length > 0
                ? <CustomBarChart data={topOrg} layout="vertical" unit=" evt" />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>

            {/* Créneaux */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par créneau</h2>
              {(data.creneaux || []).length > 0
                ? <CustomPieChart data={(data.creneaux || []).map((c: any) => ({ name: c.creneau, value: c.nbEvenements }))} unit=" evt" />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>

            {/* Jours */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Répartition par jour de la semaine</h2>
              {(data.jours || []).length > 0
                ? <CustomBarChart
                    data={(data.jours || []).map((j: any) => ({
                      name: j.jour.substring(0, 3),
                      value: j.nbEvenements,
                    }))}
                    unit=" evt"
                  />
                : <p className="text-sm text-gray-400">Aucune donnée</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
