import axios, { AxiosResponse } from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const baseURL = rawApiUrl.startsWith('http://') || rawApiUrl.startsWith('https://')
  ? rawApiUrl
  : `https://${rawApiUrl}`;

export const api = axios.create({ baseURL });

api.interceptors.request.use((c) => {
  const t = sessionStorage.getItem('care_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

api.interceptors.response.use(
  (r: AxiosResponse) => r,
  (e: unknown) => {
    const err = e as { response?: { status?: number }; config?: { url?: string } };
    if (err.response?.status === 401 && !String(err.config?.url ?? '').includes('/auth/login')) {
      sessionStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(e);
  },
);

export const errMsg = (e: unknown): string => {
  const err = e as { response?: { data?: { message?: string } }; message?: string };
  return err?.response?.data?.message ?? err?.message ?? 'Request failed';
};

export async function downloadBlob(url: string, fallbackName: string): Promise<void> {
  const r = await api.get<Blob>(url, { responseType: 'blob' });
  const cd = String(r.headers['content-disposition'] ?? '');
  const m = /filename\*?=(?:UTF-8'')?\"?([^";]+)\"?/i.exec(cd);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(r.data);
  a.download = m ? decodeURIComponent(m[1]) : fallbackName;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const PHASES = [
  'DETECTION', 'TRIAGE', 'CONTAINMENT', 'ERADICATION',
  'RECOVERY', 'POST_INCIDENT_REVIEW', 'CLOSURE',
] as const;

export const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

export const SCENARIOS = [
  'PHISHING', 'CREDENTIAL_THEFT', 'SOCIAL_ENGINEERING',
  'UNAUTHORISED_DATA_ACCESS', 'RANSOMWARE', 'OTHER',
] as const;

export const ROLES = ['ADMIN', 'INVESTIGATOR', 'ANALYST', 'GRC_MANAGER', 'AUDITOR'] as const;

export type Severity = typeof SEVERITIES[number];
export type Phase = typeof PHASES[number];
export type Role = typeof ROLES[number];

export const sevColor = (_s: string): 'default' => 'default';

export const fmt = (s?: string | null): string =>
  s ? s.replace('T', ' ').slice(0, 19) : '-';
