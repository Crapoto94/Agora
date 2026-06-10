import axios from 'axios';

const BASE = (import.meta as any).env?.VITE_API_URL || '';

const client = axios.create({ baseURL: `${BASE}/api/v1` });

client.interceptors.response.use(
  r => r,
  err => {
    console.error('[API]', err.response?.data?.error || err.message);
    return Promise.reject(err);
  }
);

export default client;
