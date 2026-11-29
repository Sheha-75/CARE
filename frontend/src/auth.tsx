import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { api } from './api';

interface User { username: string; role: string }
interface Ctx {
  user: User | null;
  login: (u: string, p: string) => Promise<void>;
  logout: () => void;
  canWrite: boolean;
  canGovern: boolean;
  canLead: boolean;
  canClose: boolean;
  canAudit: boolean;
  isAdmin: boolean;
  roleLabel: string;
  roleColor: string;
}
const AuthCtx = createContext<Ctx>(null as unknown as Ctx);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(sessionStorage.getItem('care_user') ?? 'null'); } catch { return null; }
  });
  const store = (data: any) => {
    sessionStorage.setItem('care_token', data.token);
    const u = { username: data.username, role: data.role };
    sessionStorage.setItem('care_user', JSON.stringify(u));
    setUser(u);
  };
  const login = async (username: string, password: string) => store((await api.post('/api/auth/login', { username, password })).data);
  const logout = () => { sessionStorage.clear(); setUser(null); };

  // keep the session alive while the user is active; sign out when the token has expired
  useEffect(() => {
    if (!user) return;
    const tick = async () => {
      const t = sessionStorage.getItem('care_token');
      if (!t) return;
      try {
        const left = jwtDecode<{ exp: number }>(t).exp * 1000 - Date.now();
        if (left <= 0) { logout(); window.location.href = '/login'; }
        else if (left < 10 * 60 * 1000) store((await api.post('/api/auth/refresh')).data);
      } catch { /* ignore transient errors; the 401 interceptor handles invalid tokens */ }
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [user?.username]);

  const role = user?.role ?? '';
  const ROLE_META: Record<string, { label: string; color: string }> = {
    ADMIN:        { label: 'Administrator', color: '#9B1B30' },
    INVESTIGATOR: { label: 'Investigator',  color: '#B25A2A' },
    ANALYST:      { label: 'Analyst',       color: '#2A6E9B' },
    GRC_MANAGER:  { label: 'GRC Manager',   color: '#2A7A5B' },
  };
  const meta = ROLE_META[role] ?? { label: role, color: '#6E5860' };
  return (
    <AuthCtx.Provider value={{
      user, login, logout,
      canWrite:  ['ADMIN', 'INVESTIGATOR', 'ANALYST'].includes(role),
      canGovern: ['ADMIN', 'GRC_MANAGER'].includes(role),
      canLead:   ['ADMIN', 'INVESTIGATOR'].includes(role),
      canClose:  ['ADMIN', 'INVESTIGATOR', 'GRC_MANAGER'].includes(role),
      canAudit:  ['ADMIN', 'AUDITOR'].includes(role),
      isAdmin:   role === 'ADMIN',
      roleLabel: meta.label,
      roleColor: meta.color,
    }}>
      {children}
    </AuthCtx.Provider>
  );
}
