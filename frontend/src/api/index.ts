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
export const getOrganismeReservations = (id: number, range: DateRange) =>
  client.get(`/organismes/${id}/reservations${params(range)}`).then(r => r.data);

// --- Manifestations refusées ---
export const getRefusStats = (range: DateRange) =>
  client.get(`/refus/stats${params(range)}`).then(r => r.data);

// --- Manifestations annulées ---
export const getAnnulStats = (range: DateRange) =>
  client.get(`/annul/stats${params(range)}`).then(r => r.data);

// --- Exports Excel ---
async function downloadXlsx(url: string, filename: string) {
  const res = await client.get(url, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export const exportOrganismes = (range: DateRange, search = '') =>
  downloadXlsx(`/organismes/export${params({ ...range, search })}`, `organismes_${range.dateDebut}_${range.dateFin}.xlsx`);
export const exportOrganismeReservations = (id: number, range: DateRange) =>
  downloadXlsx(`/organismes/${id}/reservations/export${params(range)}`, `reservations_${id}_${range.dateDebut}_${range.dateFin}.xlsx`);
export const exportRefus = (range: DateRange) =>
  downloadXlsx(`/refus/export${params(range)}`, `refusees_${range.dateDebut}_${range.dateFin}.xlsx`);
export const exportAnnul = (range: DateRange) =>
  downloadXlsx(`/annul/export${params(range)}`, `annulees_${range.dateDebut}_${range.dateFin}.xlsx`);

// --- Config DB ---
export const getDbConfig = () => client.get('/config/db').then(r => r.data);
export const saveDbConfig = (cfg: object) => client.post('/config/db', cfg).then(r => r.data);
export const testDbConfig = (cfg: object) => client.post('/config/db/test', cfg).then(r => r.data);

// --- Status ---
export const getStatus = () =>
  client.get('/../../api/status').catch(() => ({ data: { status: 'unknown' } })).then(r => r.data);

// --- Auth ---
export const login = (username: string, password: string) =>
  client.post('/auth/login', { username, password }).then(r => r.data);
export const getMe = () => client.get('/auth/me').then(r => r.data);
export const changePassword = (currentPassword: string, newPassword: string) =>
  client.post('/auth/change-password', { currentPassword, newPassword }).then(r => r.data);

// --- Utilisateurs (admin) ---
export const getUsers = () => client.get('/users').then(r => r.data);
export const createUser = (u: object) => client.post('/users', u).then(r => r.data);
export const updateUser = (id: string, u: object) => client.put(`/users/${id}`, u).then(r => r.data);
export const deleteUser = (id: string) => client.delete(`/users/${id}`).then(r => r.data);
