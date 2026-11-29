import { createContext, useContext, useState, ReactNode } from 'react';
import { Snackbar, Alert } from '@mui/material';

type Fn = (msg: string, severity?: 'success' | 'error' | 'info') => void;
const T = createContext<Fn>(() => {});
export const useToast = () => useContext(T);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<{ msg: string; sev: 'success' | 'error' | 'info' } | null>(null);
  return (
    <T.Provider value={(msg: string, sev: 'success' | 'error' | 'info' = 'success') => setS({ msg, sev })}>
      {children}
      <Snackbar open={!!s} autoHideDuration={5000} onClose={() => setS(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        {s ? <Alert severity={s.sev} variant="filled" onClose={() => setS(null)}>{s.msg}</Alert> : undefined}
      </Snackbar>
    </T.Provider>
  );
}
