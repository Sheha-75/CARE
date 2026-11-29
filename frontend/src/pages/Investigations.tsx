import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardActionArea, CardContent, Chip,
  Divider, Drawer, IconButton, MenuItem, Skeleton, Stack,
  TextField, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { motion, AnimatePresence } from 'framer-motion';
import AddIcon from '@mui/icons-material/Add';
import ViewListIcon from '@mui/icons-material/ViewList';
import GridViewIcon from '@mui/icons-material/GridView';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import CloseIcon from '@mui/icons-material/Close';
import LaunchIcon from '@mui/icons-material/Launch';
import ShieldIcon from '@mui/icons-material/Security';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { api, errMsg, fmt, SEVERITIES } from '../api';
import { useThemeMode, MONO } from '../theme';
import CaseDialog from './CaseForm';
import { useAuth } from '../auth';

interface InvestigationCase {
  id: number;
  caseNumber: string;
  title: string;
  severity: string;
  phase: string;
  status: string;
  assignedInvestigator: string | null;
  createdAt: string;
  description?: string | null;
  scenario?: string | null;
}

function SkeletonCard() {
  return (
    <Card>
      <CardContent>
        <Skeleton width="40%" height={20} />
        <Skeleton width="80%" height={28} sx={{ mt: 1 }} />
        <Skeleton width="60%" height={18} sx={{ mt: 1 }} />
        <Stack direction="row" spacing={1} mt={1}>
          <Skeleton width={60} height={24} sx={{ borderRadius: 4 }} />
          <Skeleton width={80} height={24} sx={{ borderRadius: 4 }} />
        </Stack>
      </CardContent>
    </Card>
  );
}

function CaseCard({
  c,
  isSelected,
  onClick,
}: {
  c: InvestigationCase;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Card
      sx={{
        position: 'relative',
        overflow: 'hidden',
        border: isSelected
          ? `1.5px solid ${isDark ? '#ffffff' : '#09090b'}`
          : `1px solid ${isDark ? MONO.zinc800 : MONO.zinc200}`,
        boxShadow: isSelected
          ? (isDark ? '0 4px 20px rgba(255,255,255,0.1)' : '0 4px 20px rgba(0,0,0,0.1)')
          : undefined,
      }}
    >
      <CardActionArea onClick={onClick} sx={{ p: 0 }}>
        <CardContent sx={{ p: 2.25 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Typography
              variant="caption"
              sx={{
                fontFamily: 'monospace',
                color: isDark ? '#ffffff' : '#09090b',
                fontWeight: 800,
                fontSize: '0.78rem',
              }}
            >
              {c.caseNumber}
            </Typography>
            <Chip
              size="small"
              label={c.severity}
              sx={{
                height: 20,
                fontSize: '0.65rem',
                fontWeight: 700,
                bgcolor: c.severity === 'CRITICAL'
                  ? (isDark ? '#ffffff' : '#09090b')
                  : (isDark ? MONO.zinc800 : MONO.zinc100),
                color: c.severity === 'CRITICAL'
                  ? (isDark ? '#000000' : '#ffffff')
                  : (isDark ? '#ffffff' : '#09090b'),
              }}
            />
          </Box>

          <Typography fontWeight={700} sx={{ mb: 0.75, lineHeight: 1.3, fontSize: '0.98rem' }}>
            {c.title}
          </Typography>

          {c.description && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                mb: 1.5,
                lineHeight: 1.4,
              }}
            >
              {c.description}
            </Typography>
          )}

          <Stack direction="row" spacing={0.75} flexWrap="wrap" gap={0.5}>
            <Chip size="small" label={c.phase} variant="outlined" sx={{ fontSize: '0.68rem', height: 20 }} />
            <Chip size="small" label={c.status} variant="outlined" sx={{ fontSize: '0.68rem', height: 20 }} />
            {c.scenario && (
              <Chip
                size="small"
                label={c.scenario}
                sx={{
                  bgcolor: isDark ? MONO.zinc800 : MONO.zinc100,
                  fontSize: '0.65rem',
                  height: 20,
                }}
              />
            )}
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, pt: 1.25, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AssignmentIndIcon sx={{ fontSize: 14 }} />
              {c.assignedInvestigator ?? 'Unassigned'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {fmt(c.createdAt)}
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default function Investigations() {
  const nav = useNavigate();
  const { canLead } = useAuth();
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [rows, setRows] = useState<InvestigationCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [sev, setSev] = useState('');
  const [st, setSt] = useState('');
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCase, setSelectedCase] = useState<InvestigationCase | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/api/investigations', {
        params: { q: q || undefined, severity: sev || undefined, status: st || undefined },
      })
      .then((r) => {
        setRows(r.data);
        setErr('');
      })
      .catch((e) => setErr(errMsg(e)))
      .finally(() => setLoading(false));
  }, [q, sev, st]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      {/* Header Banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <Box
          sx={{
            p: 2.5,
            borderRadius: 2.5,
            backgroundColor: isDark ? MONO.carbon : MONO.white,
            border: `1px solid ${isDark ? MONO.zinc800 : MONO.zinc200}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ShieldIcon sx={{ fontSize: 24, color: isDark ? '#ffffff' : '#09090b' }} />
              <Typography variant="h5" fontWeight={800}>
                Investigations Directory
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Forensic Incident Workspaces ({rows.length} total cases)
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <ToggleButtonGroup
              size="small"
              value={viewMode}
              exclusive
              onChange={(_, v) => v && setViewMode(v)}
            >
              <ToggleButton value="grid"><GridViewIcon fontSize="small" /></ToggleButton>
              <ToggleButton value="list"><ViewListIcon fontSize="small" /></ToggleButton>
            </ToggleButtonGroup>

            {canLead && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
                New Investigation
              </Button>
            )}
          </Stack>
        </Box>
      </motion.div>

      {err && <Alert severity="error">{err}</Alert>}

      {/* Filter Toolbar */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap>
        <TextField
          size="small"
          label="Search title, case number, or description"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ minWidth: 320, flex: 1 }}
        />
        <TextField
          size="small"
          select
          label="Severity"
          value={sev}
          onChange={(e) => setSev(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Severities</MenuItem>
          {SEVERITIES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          select
          label="Status"
          value={st}
          onChange={(e) => setSt(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Statuses</MenuItem>
          {['OPEN', 'IN_PROGRESS', 'CONTAINED', 'CLOSED'].map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Stack>

      {/* Split View Container */}
      <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {loading ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 2 }}>
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </Box>
          ) : viewMode === 'grid' ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 2 }}>
              <AnimatePresence>
                {rows.map((c, i) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ delay: i * 0.02, duration: 0.2 }}
                    layout
                  >
                    <CaseCard
                      c={c}
                      isSelected={selectedCase?.id === c.id}
                      onClick={() => setSelectedCase(c)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {rows.length === 0 && (
                <Box sx={{ gridColumn: '1/-1', textAlign: 'center', py: 8 }}>
                  <FolderOpenIcon sx={{ fontSize: 50, color: 'text.disabled', mb: 1 }} />
                  <Typography color="text.secondary">No investigations match your filters.</Typography>
                </Box>
              )}
            </Box>
          ) : (
            <Card>
              <CardContent sx={{ overflowX: 'auto', p: 0, '&:last-child': { pb: 0 } }}>
                <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                  <Box component="thead">
                    <Box component="tr">
                      {['Case', 'Title', 'Severity', 'Phase', 'Status', 'Investigator', 'Created'].map((h) => (
                        <Box
                          key={h}
                          component="th"
                          sx={{
                            px: 2,
                            py: 1.5,
                            textAlign: 'left',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            color: isDark ? MONO.zinc400 : MONO.zinc500,
                            borderBottom: `1px solid ${isDark ? MONO.zinc800 : MONO.zinc200}`,
                          }}
                        >
                          {h}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                  <Box component="tbody">
                    {rows.map((c) => (
                      <Box
                        key={c.id}
                        component="tr"
                        onClick={() => setSelectedCase(c)}
                        sx={{
                          cursor: 'pointer',
                          bgcolor: selectedCase?.id === c.id
                            ? (isDark ? MONO.zinc800 : MONO.zinc100)
                            : 'transparent',
                          borderBottom: `1px solid ${isDark ? MONO.zinc800 : MONO.zinc100}`,
                          '&:hover': { bgcolor: isDark ? alpha(MONO.white, 0.04) : alpha(MONO.black, 0.03) },
                          transition: 'background 0.15s',
                        }}
                      >
                        <Box component="td" sx={{ px: 2, py: 1.25, fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#fff' : '#000' }}>
                          {c.caseNumber}
                        </Box>
                        <Box component="td" sx={{ px: 2, py: 1.25, fontWeight: 600 }}>
                          {c.title}
                        </Box>
                        <Box component="td" sx={{ px: 2, py: 1.25 }}>
                          <Chip
                            size="small"
                            label={c.severity}
                            sx={{
                              fontSize: '0.68rem',
                              bgcolor: c.severity === 'CRITICAL' ? (isDark ? '#fff' : '#000') : 'transparent',
                              color: c.severity === 'CRITICAL' ? (isDark ? '#000' : '#fff') : 'inherit',
                            }}
                          />
                        </Box>
                        <Box component="td" sx={{ px: 2, py: 1.25, fontSize: '0.82rem' }}>{c.phase}</Box>
                        <Box component="td" sx={{ px: 2, py: 1.25, fontSize: '0.82rem' }}>{c.status}</Box>
                        <Box component="td" sx={{ px: 2, py: 1.25, fontSize: '0.82rem', color: 'text.secondary' }}>
                          {c.assignedInvestigator ?? '-'}
                        </Box>
                        <Box component="td" sx={{ px: 2, py: 1.25, fontSize: '0.78rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                          {fmt(c.createdAt)}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>

        {/* Right: Split View Inspector */}
        {selectedCase && (
          <Box
            component={motion.div}
            initial={{ opacity: 0, x: 20, width: 0 }}
            animate={{ opacity: 1, x: 0, width: 350 }}
            exit={{ opacity: 0, x: 20, width: 0 }}
            transition={{ duration: 0.25 }}
            sx={{ display: { xs: 'none', md: 'block' }, flexShrink: 0 }}
          >
            <Card
              sx={{
                position: 'sticky',
                top: 84,
                border: `1px solid ${isDark ? MONO.zinc700 : MONO.zinc300}`,
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 800, color: isDark ? '#fff' : '#000', fontSize: '0.85rem' }}>
                    {selectedCase.caseNumber}
                  </Typography>
                  <IconButton size="small" onClick={() => setSelectedCase(null)}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.2, mb: 1.5 }}>
                  {selectedCase.title}
                </Typography>

                <Stack direction="row" spacing={1} mb={2} flexWrap="wrap" gap={0.5}>
                  <Chip size="small" label={selectedCase.severity} />
                  <Chip size="small" label={selectedCase.phase} variant="outlined" />
                  <Chip size="small" label={selectedCase.status} variant="outlined" />
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.5 }}>
                  Summary Brief
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.5, maxHeight: 120, overflowY: 'auto' }}>
                  {selectedCase.description || 'No detailed incident description recorded yet.'}
                </Typography>

                <Stack spacing={1.25} sx={{ mb: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Lead Investigator:</Typography>
                    <Typography variant="caption" fontWeight={700}>{selectedCase.assignedInvestigator ?? 'Unassigned'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">Opened On:</Typography>
                    <Typography variant="caption" fontWeight={700}>{fmt(selectedCase.createdAt)}</Typography>
                  </Box>
                </Stack>

                <Button
                  fullWidth
                  variant="contained"
                  endIcon={<LaunchIcon />}
                  onClick={() => nav(`/investigations/${selectedCase.id}`)}
                  sx={{ py: 1.2 }}
                >
                  Open Reconstruction Workspace
                </Button>
              </CardContent>
            </Card>
          </Box>
        )}
      </Box>

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          anchor="bottom"
          open={Boolean(selectedCase)}
          onClose={() => setSelectedCase(null)}
        >
          {selectedCase && (
            <Box sx={{ p: 3, maxHeight: '80vh', overflowY: 'auto' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 800 }}>
                  {selectedCase.caseNumber}
                </Typography>
                <IconButton size="small" onClick={() => setSelectedCase(null)}><CloseIcon /></IconButton>
              </Box>
              <Typography variant="h6" fontWeight={800} mb={1}>{selectedCase.title}</Typography>
              <Stack direction="row" spacing={1} mb={2}>
                <Chip size="small" label={selectedCase.severity} />
                <Chip size="small" label={selectedCase.phase} variant="outlined" />
              </Stack>
              <Typography variant="body2" color="text.secondary" mb={2}>{selectedCase.description}</Typography>
              <Button fullWidth variant="contained" onClick={() => nav(`/investigations/${selectedCase.id}`)}>
                Open Investigation
              </Button>
            </Box>
          )}
        </Drawer>
      )}

      <CaseDialog
        open={open}
        onClose={() => setOpen(false)}
        onSaved={(c) => {
          setOpen(false);
          nav(`/investigations/${c.id}`);
        }}
      />
    </Box>
  );
}
