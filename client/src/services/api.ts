import axios, { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { browserStorage, handleDemoRequest } from './demoDb.js';
import { useDemoMode } from './demoMode';

const baseURL = import.meta.env.VITE_API_URL || '/api';
const HEALTH_TIMEOUT_MS = 2500;

function healthUrl(): string {
  return `${String(baseURL).replace(/\/$/, '')}/health`;
}

async function probeLiveApi(): Promise<boolean> {
  try {
    const res = await axios.get(healthUrl(), {
      timeout: HEALTH_TIMEOUT_MS,
      validateStatus: () => true,
    });
    return res.status === 200 && res.data?.status === 'ok';
  } catch {
    return false;
  }
}

let decision: Promise<boolean> | null = null;

function apiIsLive(): Promise<boolean> {
  if (!decision) {
    decision = probeLiveApi().then((live) => {
      useDemoMode.getState().mark(!live);
      return live;
    });
  }
  return decision;
}

void apiIsLive();

function headerValue(headers: InternalAxiosRequestConfig['headers'], name: string): string {
  const bag = AxiosHeaders.from(headers || {});
  const value = bag.get(name);
  if (Array.isArray(value)) return value[0] ? String(value[0]) : '';
  return value == null ? '' : String(value);
}

function demoAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const result = handleDemoRequest(browserStorage(), {
    method: config.method,
    url: config.url,
    data: config.data,
    params: config.params as Record<string, string | number | boolean | undefined> | undefined,
    headers: { authorization: headerValue(config.headers, 'Authorization') },
  });
  const response: AxiosResponse = {
    data: result.data,
    status: result.status,
    statusText: result.status >= 400 ? 'Error' : 'OK',
    headers: AxiosHeaders.from({ 'content-type': 'application/json' }),
    config,
    request: {},
  };
  if (result.status >= 400) {
    const message = typeof result.data?.error === 'string' ? result.data.error : 'Request failed';
    return Promise.reject(new AxiosError(
      message,
      AxiosError.ERR_BAD_RESPONSE,
      config,
      {},
      response,
    ));
  }
  return Promise.resolve(response);
}

const transport = axios.getAdapter(['xhr', 'http', 'fetch']);

const api = axios.create({
  baseURL,
  adapter: async (config) => {
    const live = await apiIsLive();
    if (!live) return demoAdapter(config);
    return transport(config);
  },
});

let demoRedirectLock = false;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hz_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      if (useDemoMode.getState().demo) {
        const url = String(err.config?.url || '');
        const path = window.location.pathname;
        const authAttempt = url.includes('/auth/login') || url.includes('/auth/register');
        const alreadyOnAuth = path === '/login' || path === '/register';
        if (!authAttempt && !alreadyOnAuth && !demoRedirectLock) {
          demoRedirectLock = true;
          localStorage.removeItem('hz_token');
          localStorage.removeItem('hz_user');
          window.location.assign('/login');
        }
      } else {
        localStorage.removeItem('hz_token');
        localStorage.removeItem('hz_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

export default api;
