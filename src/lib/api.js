import axios from 'axios';
import { fileToBase64 } from './utils';

export function getApiBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  return raw.replace(/\/+$/, '').replace(/\/api$/, '');
}

const TOKEN_KEY = 'ecosort_jwt';

export function setStoredToken(token) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export const api = axios.create({
  baseURL: `${getApiBaseUrl()}/api`,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const isNetwork = !error.response && (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED');
    if (config && isNetwork && config.method?.toLowerCase() === 'get' && !config._retried) {
      config._retried = true;
      await new Promise((r) => setTimeout(r, 350));
      return api(config);
    }
    if (isNetwork) {
      error.message = 'Unable to connect to the EcoSort server. Please check your connection and try again.';
    }
    return Promise.reject(error);
  }
);

export async function uploadImageFile(file, folder = 'ecosort') {
  if (!file) throw new Error('Please choose an image file.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP, GIF) are allowed.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.');
  }
  const base64 = await fileToBase64(file);
  const { data } = await api.post('/upload', { image: base64, folder });
  if (!data?.url) throw new Error('Image upload failed.');
  return data.url;
}
