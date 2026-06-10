import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ChevronRight } from 'lucide-react';
import { getSalles, getOccupationSalles } from '../api';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import DateRangePicker from '../components/DateRangePicker';

interface Salle { id: number; libelle: string; idPere: number | null; nbPlaces: number; niveau: number; }
interface OccSalle { idSalle: number; salle: string; batiment: string; nbEvenements: number; nbManifestations: number; nbOrganismes: number; heuresOccupees: number; dureeMoyenneH: number; capacite: number; }

const thisYear = new Date().getFullYear();

export default function Salles() {
  const navigate = useNavigate();
  const [range, setRange] = useState({ dateDebut: `${thisYear}-01-01`, dateFin: `${thisYear}-12-31` });
  const [salles, setSalles] = useState<Salle[]>([]);
  const [occ, setOcc] = useState<OccSalle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getSalles().then(setSalles).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    getOccupationSalles(range)
      .then(setOcc)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [range]);

  // Build hierarchy
  const roots = salles.filter(s => s.idPere === null);
  const children = (parentId: number) => salles.filter(s => s.idPere === parentId);
  const occMap = Object.fromEntries(occ.map(o => [o.idSalle, o]));
  const maxEvt = Math.max(...occ.map(o => o.nbEvenements), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Salles</h1>
          <p className="text-sm text-gray-500">Occupation par salle sur la période</p>
        </div>
        <DateRangePicker {...range} onChange={setRange} />
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}

      {!loading && (
        <div className="space-y-4">
          {roots.map(root => {
            const subs = children(root.id);
            return (
              <div key={root.id} className="card p-0 overflow-hidden">
                {/* Building header */}
                <div className="bg-ville-50 border-b border-ville-100 px-5 py-3 flex items-center gap-2">
                  <Building2 size={16} className="text-ville" />
                  <span className="font-semibold text-ville">{root.libelle || `Bâtiment #${root.id}`}</span>
                  {root.nbPlaces > 0 && <span className="text-xs text-gray-500 ml-1">({root.nbPlaces} places)</span>}
                </div>

                {/* Rooms */}
                <div className="divide-y divide-gray-50">
                  {(subs.length > 0 ? subs : [root]).map(s => {
                    const o = occMap[s.id];
                    const pct = o ? Math.round((o.nbEvenements / maxEvt) * 100) : 0;
                    return (
                      <button
                        key={s.id}
                        onClick={() => navigate(`/salles/${s.id}`)}
                        className="w-full text-left px-5 py-3.5 hover:bg-gray-50 transition-colors flex items-center gap-4"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm text-gray-800 truncate">
                              {s.libelle || `Salle #${s.id}`}
                            </span>
                            {s.nbPlaces > 0 && (
                              <span className="text-xs text-gray-400 flex-shrink-0">{s.nbPlaces} places</span>
                            )}
                          </div>
                          {o && (
                            <div className="mt-1.5 w-full bg-gray-100 rounded-full h-1.5">
                              <div className="bg-ville h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-6 text-right flex-shrink-0">
                          {o ? (
                            <>
                              <div>
                                <div className="text-sm font-bold text-gray-900">{o.nbEvenements.toLocaleString('fr')}</div>
                                <div className="text-xs text-gray-400">événements</div>
                              </div>
                              <div>
                                <div className="text-sm font-bold text-gray-900">{Math.round(o.heuresOccupees).toLocaleString('fr')} h</div>
                                <div className="text-xs text-gray-400">occupées</div>
                              </div>
                              <div>
                                <div className="text-sm font-bold text-gray-900">{o.nbOrganismes}</div>
                                <div className="text-xs text-gray-400">organismes</div>
                              </div>
                            </>
                          ) : (
                            <span className="text-xs text-gray-400">Aucune réservation</span>
                          )}
                          <ChevronRight size={16} className="text-gray-300" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
