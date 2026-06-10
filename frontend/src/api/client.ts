import axios from 'axios';

const BASE = (import.meta as any).env?.VITE_API_URL || '';

export const TOKEN_KEY = 'agora_token';

const client = axios.create({ baseURL: `${BASE}/api/v1` });

// Injecte le token JWT sur chaque requête
client.interceptors.request.use(cfg => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    cfg.headers = cfg.headers || {};
    (cfg.headers as any).Authorization = `Bearer ${token}`;
  }
  return cfg;
});

client.interceptors.response.use(
  r => r,
  err => {
    // Session expirée / invalide → purge + retour au login
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
    }
    console.error('[API]', err.response?.data?.error || err.message);
    return Promise.reject(err);
  }
);

export default client;
