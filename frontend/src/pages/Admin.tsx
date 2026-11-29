import { useEffect, useState, useCallback } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Divider,
  IconButton, MenuItem, Pagination, Stack, Switch, Table,
  TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import AddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import HistoryIcon from '@mui/icons-material/History';
import { api, errMsg, fmt, ROLES } from '../api';
import { useAuth } from '../auth';
import { useToast } from '../toast';

interface AuditEntry {
  id: number;
  at: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: number | null;
  detail: string | null;
}

interface AuditPage {
  content: AuditEntry[];
  totalElements: number;
  totalPages: number;
  page: number;
}

interface User {
  id: number;
  username: string;
  role: string;
  enabled: boolean;
}

const ACTION_COLORS: Record<string, 'default'> = {
  LOGIN: 'default',
  CASE_CREATED: 'default',
  CASE_UPDATED: 'default',
  CASE_DELETED: 'default',
  EVIDENCE_UPLOADED: 'default',
  EVIDENCE_DOWNLOADED: 'default',
  HOLD_SET: 'default',
  HOLD_RELEASED: 'default',
  DISPOSED: 'default',
};

export default function Admin() {
  const { user } = useAuth();
  const toast = useToast();
  const theme = useTheme();
  const pal = theme.palette.primary.main;
  const isAdmin = user?.role === 'ADMIN';

  const [users, setUsers] = useState<User[]>([]);
  const [auditPage, setAuditPage] = useState<AuditPage>({ content: [], totalElements: 0, totalPages: 1, page: 0 });
  const [err, setErr] = useState('');
  const [f, setF] = useState({ username: '', password: '', role: 'INVESTIGATOR' });

  // Audit filters
  const [auditQ, setAuditQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [pageNum, setPageNum] = useState(0);
  const PAGE_SIZE = 50;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(auditQ), 350);
    return () => clearTimeout(t);
  }, [auditQ]);

  useEffect(() => { setPageNum(0); }, [debouncedQ]);

  const loadUsers = useCallback(() => {
    if (isAdmin) api.get('/api/users').then((r) => setUsers(r.data)).catch((e) => setErr(errMsg(e)));
  }, [isAdmin]);

  const loadAudit = useCallback(() => {
    api.get('/api/audit', {
      params: { page: pageNum, size: PAGE_SIZE, q: debouncedQ || undefined },
    })
      .then((r) => setAuditPage(r.data))
      .catch((e) => setErr(errMsg(e)));
  }, [pageNum, debouncedQ]);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => { loadAudit(); }, [loadAudit]);

  const add = async () => {
    try {
      await api.post('/api/auth/register', f);
      toast('User created');
      setF({ username: '', password: '', role: 'INVESTIGATOR' });
      loadUsers();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { fieldErrors?: { password?: string }; message?: string } }; message?: string };
      toast(err?.response?.data?.fieldErrors?.password ?? err?.response?.data?.message ?? err?.message ?? 'Failed', 'error');
    }
  };

  const toggle = async (u: User) => {
    try {
      await api.put(`/api/users/${u.id}/enabled`, null, { params: { value: !u.enabled } });
      loadUsers();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <Typography variant="h5" fontWeight={800}>Users &amp; Audit</Typography>
        <Typography variant="body2" color="text.secondary">Manage users and review the full audit trail</Typography>
      </motion.div>

      {err && <Alert severity="error">{err}</Alert>}

      {/* Users section */}
      {isAdmin && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <AdminPanelSettingsIcon sx={{ color: pal, fontSize: 20 }} />
                <Typography fontWeight={700}>Users</Typography>
                <Chip size="small" label={users.length} sx={{ ml: 'auto' }} />
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={2} flexWrap="wrap" useFlexGap>
                <TextField
                  size="small" label="Username" value={f.username}
                  onChange={(e) => setF({ ...f, username: e.target.value })}
                  sx={{ minWidth: 180, flex: 1 }}
                />
                <TextField
                  size="small" label="Password (min 10 chars)" type="password" value={f.password}
                  onChange={(e) => setF({ ...f, password: e.target.value })}
                  sx={{ minWidth: 200, flex: 1 }}
                />
                <TextField
                  size="small" select label="Role" value={f.role}
                  onChange={(e) => setF({ ...f, role: e.target.value })}
                  sx={{ minWidth: 160 }}
                >
                  {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </TextField>
                <Button
                  variant="contained" startIcon={<AddIcon />} onClick={add}
                  disabled={!f.username || f.password.length < 10}
                >
                  Add user
                </Button>
              </Stack>

              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Username</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Enabled</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{u.username}</TableCell>
                        <TableCell>
                          <Chip size="small" label={u.role} variant="outlined" sx={{ fontSize: '0.7rem' }} />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={u.enabled}
                            disabled={u.username === user?.username}
                            onChange={() => toggle(u)}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Audit log section */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              <HistoryIcon sx={{ color: pal, fontSize: 20 }} />
              <Typography fontWeight={700}>Audit Log</Typography>
              <Chip
                size="small"
                label={`${auditPage.totalElements.toLocaleString()} entries`}
                sx={{ ml: 0.5 }}
              />
              <Box sx={{ flex: 1 }} />
              <TextField
                size="small"
                placeholder="Search actor, action, entity…"
                value={auditQ}
                onChange={(e) => setAuditQ(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 0.5, color: 'text.secondary', fontSize: 18 }} />,
                  endAdornment: auditQ ? (
                    <IconButton size="small" onClick={() => setAuditQ('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  ) : null,
                }}
                sx={{ minWidth: 280 }}
              />
            </Box>

            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Time</TableCell>
                    <TableCell>Actor</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Entity</TableCell>
                    <TableCell>Detail</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {auditPage.content.map((a, i) => (
                    <motion.tr
                      key={a.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.01 }}
                    >
                      <TableCell sx={{ fontSize: '0.78rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        {fmt(a.at)}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.82rem' }}>{a.actor}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={a.action}
                          color={ACTION_COLORS[a.action] ?? 'default'}
                          sx={{ fontSize: '0.68rem', height: 20 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem' }}>
                        {a.entityType} {a.entityId != null ? `#${a.entityId}` : ''}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: '0.78rem',
                          maxWidth: 300,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'text.secondary',
                        }}
                        title={a.detail ?? undefined}
                      >
                        {a.detail}
                      </TableCell>
                    </motion.tr>
                  ))}
                  {auditPage.content.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                        No audit entries found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>

            {auditPage.totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
                <Pagination
                  count={auditPage.totalPages}
                  page={pageNum + 1}
                  onChange={(_, p) => setPageNum(p - 1)}
                  color="primary"
                  shape="rounded"
                  size="small"
                />
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  );
}
