import { useState, FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent,
  Chip, Divider, Grid, InputAdornment, IconButton,
  TextField, Tooltip, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { motion } from 'framer-motion';
import ShieldIcon from '@mui/icons-material/Security';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import BalanceIcon from '@mui/icons-material/Balance';
import { useAuth } from '../auth';
import { errMsg } from '../api';
import { CARE_THEME } from '../theme';

// 4 RBAC roles with demo credentials and descriptions
const DEMO_ROLES = [
  {
    role: 'ADMIN',
    username: 'admin',
    password: 'ChangeMe!2026',
    label: 'Administrator',
    icon: <AdminPanelSettingsIcon sx={{ fontSize: 15 }} />,
    desc: 'Full system access — user management, all investigations, delete, audit',
    color: '#9B1B30',
    bgColor: 'rgba(155, 27, 48, 0.15)',
  },
  {
    role: 'INVESTIGATOR',
    username: 'investigator',
    password: 'Investigator!2026',
    label: 'Investigator',
    icon: <ManageSearchIcon sx={{ fontSize: 15 }} />,
    desc: 'Create & advance cases, upload evidence, run reconstructions, review MITRE',
    color: '#B25A2A',
    bgColor: 'rgba(178, 90, 42, 0.15)',
  },
  {
    role: 'ANALYST',
    username: 'analyst',
    password: 'Analyst!2026',
    label: 'Analyst',
    icon: <AnalyticsIcon sx={{ fontSize: 15 }} />,
    desc: 'Read investigations, download evidence, analyse timelines and telemetry',
    color: '#2A6E9B',
    bgColor: 'rgba(42, 110, 155, 0.15)',
  },
  {
    role: 'GRC_MANAGER',
    username: 'grc_manager',
    password: 'GrcManager!2026',
    label: 'GRC Manager',
    icon: <BalanceIcon sx={{ fontSize: 15 }} />,
    desc: 'Legal holds, evidence retention, approve communications and reports',
    color: '#2A7A5B',
    bgColor: 'rgba(42, 122, 91, 0.15)',
  },
];

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();

  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeRole, setActiveRole] = useState<string | null>(null);

  if (user) return <Navigate to="/" replace />;

  const fillRole = (dr: typeof DEMO_ROLES[0]) => {
    setU(dr.username);
    setP(dr.password);
    setActiveRole(dr.role);
    setErr('');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await login(u, p);
      nav('/');
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: CARE_THEME.dark.background,
        position: 'relative',
        overflow: 'hidden',
        px: 2,
        py: 4,
      }}
    >
      {/* Dot Grid Background */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.04,
          backgroundImage: `radial-gradient(circle at 50% 50%, #ffffff 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
          pointerEvents: 'none',
        }}
      />

      {/* Wine-dark atmospheric glow */}
      <Box
        component={motion.div}
        animate={{ opacity: [0.12, 0.22, 0.12], scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 9, ease: 'easeInOut' }}
        sx={{
          position: 'absolute',
          top: '-25%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '70vw',
          height: '70vw',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha(CARE_THEME.primary, 0.3)} 0%, transparent 65%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Two-column layout: left = branding, right = form */}
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
        sx={{ width: '100%', maxWidth: 860, zIndex: 1 }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 0,
            borderRadius: 3,
            overflow: 'hidden',
            boxShadow: '0 32px 100px rgba(0,0,0,0.85)',
          }}
        >
          {/* LEFT PANEL — Branding + RBAC Roles */}
          <Box
            sx={{
              background: `linear-gradient(160deg, #1A0810 0%, ${CARE_THEME.dark.surface} 50%, #0D050A 100%)`,
              borderRight: `1px solid ${CARE_THEME.dark.border}`,
              p: { xs: 3, md: 4 },
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            {/* Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                component={motion.div}
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: alpha(CARE_THEME.primary, 0.15),
                  border: `1px solid ${alpha(CARE_THEME.primary, 0.4)}`,
                  display: 'grid',
                  placeItems: 'center',
                  color: CARE_THEME.primary,
                  flexShrink: 0,
                  boxShadow: `0 0 20px ${alpha(CARE_THEME.primary, 0.25)}`,
                }}
              >
                <ShieldIcon sx={{ fontSize: 26 }} />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight={900} sx={{ color: '#FDF8F9', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  CARE
                </Typography>
                <Typography variant="caption" sx={{ color: CARE_THEME.dark.textSecondary, fontSize: '0.68rem', display: 'block' }}>
                  Cyber Attack Reconstruction Engine
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ color: CARE_THEME.dark.textSecondary, lineHeight: 1.7, fontSize: '0.82rem' }}>
                Command-grade forensic platform for real-time incident analysis, evidence chain-of-custody, 
                and cyber attack reconstruction using the MITRE ATT&CK™ framework.
              </Typography>
            </Box>

            {/* RBAC Role Quick-Login Panel */}
            <Box>
              <Typography variant="caption" sx={{
                color: CARE_THEME.primary, fontWeight: 800, fontSize: '0.68rem',
                letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', mb: 1.5,
              }}>
                ◈ RBAC Demo Credentials — 4 Roles
              </Typography>

              <Box sx={{ display: 'grid', gap: 1 }}>
                {DEMO_ROLES.map((dr) => (
                  <Tooltip key={dr.role} title={dr.desc} placement="right" arrow>
                    <Box
                      component={motion.div}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => fillRole(dr)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        p: 1.25,
                        borderRadius: 2,
                        cursor: 'pointer',
                        bgcolor: activeRole === dr.role ? dr.bgColor : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${activeRole === dr.role ? alpha(dr.color, 0.5) : 'rgba(255,255,255,0.07)'}`,
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: dr.bgColor,
                          borderColor: alpha(dr.color, 0.4),
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: 1.5,
                          bgcolor: alpha(dr.color, 0.2),
                          border: `1px solid ${alpha(dr.color, 0.4)}`,
                          display: 'grid',
                          placeItems: 'center',
                          color: dr.color,
                          flexShrink: 0,
                        }}
                      >
                        {dr.icon}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" sx={{ fontWeight: 800, color: '#FDF8F9', fontSize: '0.78rem' }}>
                            {dr.label}
                          </Typography>
                          <Chip
                            label={dr.role}
                            size="small"
                            sx={{
                              height: 16,
                              fontSize: '0.6rem',
                              fontWeight: 700,
                              bgcolor: alpha(dr.color, 0.2),
                              color: dr.color,
                              border: `1px solid ${alpha(dr.color, 0.3)}`,
                              '& .MuiChip-label': { px: 0.75 },
                            }}
                          />
                        </Box>
                        <Typography variant="caption" sx={{ color: CARE_THEME.dark.textSecondary, fontSize: '0.68rem', display: 'block', lineHeight: 1.3, mt: 0.25 }}>
                          {dr.username} · <span style={{ opacity: 0.6 }}>click to fill credentials</span>
                        </Typography>
                      </Box>
                      {activeRole === dr.role && (
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: dr.color, boxShadow: `0 0 6px ${dr.color}`, flexShrink: 0 }} />
                      )}
                    </Box>
                  </Tooltip>
                ))}
              </Box>
            </Box>

            {/* System Status */}
            <Box sx={{ mt: 'auto', pt: 2, borderTop: `1px solid ${CARE_THEME.dark.border}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10B981', boxShadow: '0 0 6px #10B981' }} />
                <Typography variant="caption" sx={{ color: CARE_THEME.dark.textSecondary, fontSize: '0.68rem' }}>
                  System Operational · All 4 RBAC Roles Active · TLS 1.3 Encrypted
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* RIGHT PANEL — Login Form */}
          <Box
            component="form"
            onSubmit={submit}
            sx={{
              bgcolor: CARE_THEME.dark.surface,
              p: { xs: 3, md: 4 },
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5,
              justifyContent: 'center',
            }}
          >
            <Box>
              <Typography variant="h5" fontWeight={900} sx={{ color: '#FDF8F9', letterSpacing: '-0.02em' }}>
                Secure Access
              </Typography>
              <Typography variant="body2" sx={{ color: CARE_THEME.dark.textSecondary, mt: 0.5, fontSize: '0.82rem' }}>
                Authenticate with your assigned role credentials
              </Typography>
            </Box>

            {activeRole && (
              <Box
                sx={{
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  bgcolor: alpha(DEMO_ROLES.find(r => r.role === activeRole)?.color ?? CARE_THEME.primary, 0.1),
                  border: `1px solid ${alpha(DEMO_ROLES.find(r => r.role === activeRole)?.color ?? CARE_THEME.primary, 0.3)}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                {DEMO_ROLES.find(r => r.role === activeRole)?.icon}
                <Typography variant="caption" sx={{ color: DEMO_ROLES.find(r => r.role === activeRole)?.color, fontWeight: 700, fontSize: '0.75rem' }}>
                  Logging in as {DEMO_ROLES.find(r => r.role === activeRole)?.label} ({activeRole})
                </Typography>
              </Box>
            )}

            {err && (
              <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
                <Alert severity="error" sx={{ borderRadius: 2, fontSize: '0.8rem' }}>{err}</Alert>
              </motion.div>
            )}

            <TextField
              label="Operator Username"
              value={u}
              onChange={(e) => { setU(e.target.value); setActiveRole(null); }}
              autoFocus
              required
              autoComplete="username"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: CARE_THEME.dark.neutral, fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              sx={{ input: { color: '#FDF8F9' } }}
            />

            <TextField
              label="Security Password"
              type={showPw ? 'text' : 'password'}
              value={p}
              onChange={(e) => setP(e.target.value)}
              required
              autoComplete="current-password"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: CARE_THEME.dark.neutral, fontSize: 18 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowPw((s) => !s)} edge="end" sx={{ color: CARE_THEME.dark.neutral }}>
                      {showPw ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ input: { color: '#FDF8F9' } }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={busy}
              sx={{
                py: 1.4,
                backgroundColor: CARE_THEME.primary,
                color: '#FFFFFF !important',
                fontWeight: 700,
                fontSize: '0.94rem',
                boxShadow: `0 4px 20px ${alpha(CARE_THEME.primary, 0.45)}`,
                '&:hover': {
                  backgroundColor: CARE_THEME.primaryHover,
                  boxShadow: `0 6px 28px ${alpha(CARE_THEME.primary, 0.65)}`,
                },
              }}
            >
              {busy ? 'Authenticating…' : 'Enter Command Center'}
            </Button>

            <Divider sx={{ borderColor: CARE_THEME.dark.border }}>
              <Typography variant="caption" sx={{ color: CARE_THEME.dark.textSecondary, fontSize: '0.65rem' }}>
                OR SELECT ROLE FROM PANEL
              </Typography>
            </Divider>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              {DEMO_ROLES.map((dr) => (
                <Button
                  key={dr.role}
                  size="small"
                  variant={activeRole === dr.role ? 'contained' : 'outlined'}
                  onClick={() => fillRole(dr)}
                  startIcon={dr.icon}
                  sx={{
                    fontSize: '0.7rem',
                    textTransform: 'none',
                    fontWeight: 700,
                    py: 0.75,
                    bgcolor: activeRole === dr.role ? alpha(dr.color, 0.9) : 'transparent',
                    color: activeRole === dr.role ? '#FFFFFF' : alpha('#FDF8F9', 0.65),
                    borderColor: alpha(dr.color, activeRole === dr.role ? 1 : 0.3),
                    '&:hover': {
                      bgcolor: alpha(dr.color, 0.2),
                      color: '#FDF8F9',
                      borderColor: alpha(dr.color, 0.6),
                    },
                  }}
                >
                  {dr.label}
                </Button>
              ))}
            </Box>

            <Typography variant="caption" sx={{ textAlign: 'center', color: CARE_THEME.dark.textSecondary, opacity: 0.6, fontSize: '0.65rem', mt: -0.5 }}>
              Production Forensic Workspace · Monitored Session · v4.3
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
