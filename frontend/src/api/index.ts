import client from './client';

export type DateRange = { dateDebut: string; dateFin: string };

function params(p: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => { if (v !== undefined && v !== '') q.set(k, String(v)); });
  return q.toString() ? `?${q}` : '';
}

// --- Salles ---
export const getSalles = () => client.get('/salles').then(r => r.data);
export const getSalleStats = (id: number, range: DateRange) =>
  client.get(`/salles/${id}/stats${params(range)}`).then(r => r.data);

// --- KPI ---
export const getDashboard = (range: DateRange) =>
  client.get(`/kpi/dashboard${params(range)}`).then(r => r.data);
export const getOccupationSalles = (range: DateRange) =>
  client.get(`/kpi/occupation-salles${params(range)}`).then(r => r.data);

// --- Réservations ---
export const getReservations = (p: Record<string, string | number | undefined>) =>
  client.get(`/reservations${params(p)}`).then(r => r.data);
export const getEtats = () => client.get('/reservations/etats').then(r => r.data);
export const getTypes = () => client.get('/reservations/types').then(r => r.data);

// --- Organismes ---
export const getOrganismes = (p: Record<string, string | number | undefined>) =>
  client.get(`/organismes${params(p)}`).then(r => r.data);
export const getOrganismeStats = (id: number, range: DateRange) =>
  client.get(`/organismes/${id}/stats${params(range)}`).then(r => r.data);

// --- Config DB ---
export const getDbConfig = () => client.get('/config/db').then(r => r.data);
export const saveDbConfig = (cfg: object) => client.post('/config/db', cfg).then(r => r.data);
export const testDbConfig = (cfg: object) => client.post('/config/db/test', cfg).then(r => r.data);

// --- Status ---
export const getStatus = () =>
  client.get('/../../api/status').catch(() => ({ data: { status: 'unknown' } })).then(r => r.data);
