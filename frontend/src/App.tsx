import { lazy, Suspense, useState, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Box, CircularProgress, Drawer, IconButton,
  List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Tooltip,
  Typography, TextField, InputAdornment, Badge, Avatar,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { motion, AnimatePresence } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';
import StorageIcon from '@mui/icons-material/Storage';
import LinkIcon from '@mui/icons-material/Link';
import TimelineIcon from '@mui/icons-material/Timeline';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DarkIcon from '@mui/icons-material/Brightness4';
import LightIcon from '@mui/icons-material/Brightness7';
import ShieldIcon from '@mui/icons-material/Security';
import { useAuth } from './auth';
import { useThemeMode, CARE_THEME } from './theme';
import { SidebarWaveGraphic } from './components/CareDesignSystem';
import ErrorBoundary from './ErrorBoundary';

/* Lazy-load pages for code splitting */
const Login            = lazy(() => import('./pages/Login'));
const Dashboard        = lazy(() => import('./pages/Dashboard'));
const Investigations   = lazy(() => import('./pages/Investigations'));
const InvestigationDetail = lazy(() => import('./pages/InvestigationDetail'));
const EvidenceRegister = lazy(() => import('./pages/EvidenceRegister'));
const Reference        = lazy(() => import('./pages/Reference'));
const Governance       = lazy(() => import('./pages/Governance'));
const Admin            = lazy(() => import('./pages/Admin'));
const Settings         = lazy(() => import('./pages/Settings'));

const W = 230;

function PageLoader() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '40vh' }}>
      <CircularProgress size={32} sx={{ color: CARE_THEME.primary }} />
    </Box>
  );
}

function NavLogo() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  return (
    <Box sx={{ px: 2.25, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component={motion.div}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        sx={{
          width: 32,
          height: 32,
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
          color: CARE_THEME.primary,
          flexShrink: 0,
        }}
      >
        <ShieldIcon sx={{ fontSize: 26 }} />
      </Box>
      <Box>
        <Typography
          variant="subtitle1"
          fontWeight={900}
          sx={{
            lineHeight: 1.1,
            color: c.textPrimary,
            letterSpacing: '-0.02em',
            fontSize: '1.05rem',
          }}
        >
          CARE
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: c.textSecondary,
            fontSize: '0.62rem',
            lineHeight: 1,
            display: 'block',
          }}
        >
          Cyber Attack Reconstruction Engine
        </Typography>
      </Box>
    </Box>
  );
}

function Shell() {
  const { user, logout, isAdmin, roleLabel, roleColor } = useAuth();
  const { mode, toggle } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;
  const nav = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) return <Navigate to="/login" replace />;

  const items = [
    { to: '/', label: 'Command Center', icon: <HomeIcon />, end: true },
    { to: '/investigations', label: 'Investigations', icon: <SearchIcon /> },
    { to: '/evidence', label: 'Evidence', icon: <StorageIcon /> },
    { to: '/evidence', label: 'Chain of Custody', icon: <LinkIcon /> },
    { to: '/investigations', label: 'Timeline', icon: <TimelineIcon /> },
    { to: '/reference', label: 'Reconstruction', icon: <PlayCircleOutlineIcon /> },
    { to: '/reference', label: 'Incident Response', icon: <AssignmentIcon /> },
    { to: '/investigations', label: 'Reports', icon: <DescriptionOutlinedIcon /> },
    { to: '/settings', label: 'Settings', icon: <SettingsIcon /> },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: <SettingsIcon /> }] : []),
  ];

  // User initials for Avatar
  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : 'AK';

  const getHeaderInfo = () => {
    if (location.pathname === '/') {
      return {
        title: 'Command Center',
        subtitle: 'Real-time investigation, evidence analysis, and attack reconstruction.',
      };
    }
    if (location.pathname.startsWith('/investigations/')) {
      return {
        title: 'Investigation Dossier',
        subtitle: 'Case details, forensic timeline, artifacts, and kill chain analysis.',
      };
    }
    if (location.pathname.startsWith('/investigations')) {
      return {
        title: 'Investigations',
        subtitle: 'Incident registry, threat classification, and active case tracking.',
      };
    }
    if (location.pathname.startsWith('/evidence')) {
      return {
        title: 'Evidence Register & Vault',
        subtitle: 'Cryptographic custody chains, immutable SHA-256 hashes, and legal hold.',
      };
    }
    if (location.pathname.startsWith('/reference')) {
      return {
        title: 'Attack Reconstruction & Playbooks',
        subtitle: 'MITRE ATT&CK enterprise matrix, threat playbooks, and escalation procedures.',
      };
    }
    if (location.pathname.startsWith('/governance')) {
      return {
        title: 'Compliance & Governance',
        subtitle: 'Regulatory frameworks, data retention, and forensic audit readiness.',
      };
    }
    if (location.pathname.startsWith('/settings')) {
      return {
        title: 'Settings & Security Audit',
        subtitle: 'System security configuration, API keys, and audit logging.',
      };
    }
    if (location.pathname.startsWith('/admin')) {
      return {
        title: 'Platform Administration',
        subtitle: 'User access control, RBAC permissions, and system health telemetry.',
      };
    }
    return {
      title: 'Command Center',
      subtitle: 'Real-time investigation, evidence analysis, and attack reconstruction.',
    };
  };
  const headerInfo = getHeaderInfo();

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', zIndex: 1 }}>
      <NavLogo />
      <List sx={{ flex: 1, px: 1.25, py: 0.5 }}>
        {items.map((item, idx) => {
          const active = item.end
            ? location.pathname === item.to
            : location.pathname === item.to && idx !== 0;

          return (
            <ListItemButton
              key={`${item.label}-${idx}`}
              component={NavLink}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              sx={{
                position: 'relative',
                color: active ? '#FFFFFF' : c.textSecondary,
                bgcolor: active ? `${CARE_THEME.primary} !important` : 'transparent',
                borderRadius: 2,
                my: 0.25,
                py: 0.85,
                px: 1.5,
                '&:hover': {
                  bgcolor: active ? CARE_THEME.primaryHover : isDark ? alpha('#FFFFFF', 0.05) : alpha('#000000', 0.04),
                  color: active ? '#FFFFFF' : c.textPrimary,
                },
                '& .MuiListItemIcon-root': {
                  color: active ? '#FFFFFF' : c.textSecondary,
                  minWidth: 32,
                  '& svg': { fontSize: 18 },
                },
                transition: 'all 0.15s',
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.8rem',
                  fontWeight: active ? 700 : 500,
                  letterSpacing: '-0.01em',
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Bottom of Sidebar: Red Wave Animation & Operational Status Pill */}
      <Box sx={{ p: 1.5 }}>
        <SidebarWaveGraphic />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            p: 1.25,
            borderRadius: 2,
            bgcolor: isDark ? '#111827' : '#FFFFFF',
            border: `1px solid ${c.border}`,
            mt: 1,
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: '#10B981',
              boxShadow: '0 0 8px #10B981',
            }}
          />
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 800, color: c.textPrimary, display: 'block', fontSize: '0.72rem', lineHeight: 1 }}>
              System Operational
            </Typography>
            <Typography variant="caption" sx={{ color: c.textSecondary, fontSize: '0.62rem' }}>
              All services running normally
            </Typography>
          </Box>
        </Box>

        {/* Logged-in User Role Badge — click to logout */}
        <Box
          onClick={logout}
          sx={{
            mt: 1.25,
            px: 1.25,
            py: 0.85,
            borderRadius: 2,
            bgcolor: isDark ? alpha(CARE_THEME.primary, 0.08) : alpha(CARE_THEME.primary, 0.05),
            border: `1px solid ${alpha(CARE_THEME.primary, 0.22)}`,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
            transition: 'all 0.15s',
            '&:hover': { bgcolor: alpha(CARE_THEME.primary, 0.14), borderColor: alpha(CARE_THEME.primary, 0.4) },
          }}
        >
          <Box
            sx={{
              width: 26,
              height: 26,
              borderRadius: 1.25,
              bgcolor: CARE_THEME.primary,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              boxShadow: `0 0 10px ${alpha(CARE_THEME.primary, 0.5)}`,
            }}
          >
            <Typography sx={{ fontSize: '0.65rem', fontWeight: 900, color: '#FFFFFF', lineHeight: 1 }}>
              {user.username.slice(0, 1).toUpperCase()}
            </Typography>
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, color: c.textPrimary, display: 'block', fontSize: '0.7rem', lineHeight: 1.1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.username}
            </Typography>
            <Typography variant="caption" sx={{ color: CARE_THEME.primary, fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.03em' }}>
              {user.role}
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: c.textSecondary, fontSize: '0.6rem', flexShrink: 0 }}>
            Logout
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      {/* Top Header */}
      <AppBar
        position="fixed"
        sx={{
          width: { xs: '100%', md: `calc(100% - ${W}px)` },
          ml: { md: `${W}px` },
          zIndex: (t) => t.zIndex.drawer - 1,
        }}
      >
        <Toolbar sx={{ gap: 2, px: { xs: 2, md: 3 } }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen((o) => !o)}
            sx={{ display: { md: 'none' } }}
            aria-label="Toggle navigation"
          >
            <MenuIcon />
          </IconButton>

          {/* Page Title & Subtitle */}
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography
              variant="subtitle1"
              fontWeight={900}
              sx={{ color: c.textPrimary, letterSpacing: '-0.02em', lineHeight: 1.15, fontSize: '1.05rem' }}
            >
              {headerInfo.title}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: c.textSecondary, fontSize: '0.7rem', display: { xs: 'none', sm: 'block' } }}
            >
              {headerInfo.subtitle}
            </Typography>
          </Box>

          <Box sx={{ flex: 1 }} />

          {/* Global Search Bar with ⌘ K Shortcut */}
          <TextField
            size="small"
            placeholder="Search investigations, evidence, or IOCs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: c.textSecondary, fontSize: 18 }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Box
                    sx={{
                      px: 0.75,
                      py: 0.2,
                      borderRadius: 1,
                      bgcolor: isDark ? '#1F2937' : '#F1F5F9',
                      border: `1px solid ${c.border}`,
                      color: c.textSecondary,
                      fontSize: '0.65rem',
                      fontWeight: 700,
                    }}
                  >
                    ⌘ K
                  </Box>
                </InputAdornment>
              ),
            }}
            sx={{
              maxWidth: 320,
              display: { xs: 'none', md: 'block' },
              '& .MuiOutlinedInput-root': {
                height: 36,
                fontSize: '0.78rem',
                bgcolor: isDark ? '#111827' : '#F8FAFC',
              },
            }}
          />

          {/* Notification Bell with Red Badge */}
          <IconButton size="small" sx={{ color: c.textSecondary }}>
            <Badge
              badgeContent={1}
              sx={{
                '& .MuiBadge-badge': {
                  bgcolor: CARE_THEME.primary,
                  color: '#FFFFFF',
                  fontSize: '0.65rem',
                  height: 16,
                  minWidth: 16,
                },
              }}
            >
              <NotificationsNoneIcon fontSize="small" />
            </Badge>
          </IconButton>

          {/* Theme Mode Switch */}
          <Tooltip title={isDark ? 'Light mode' : 'Dark mode'}>
            <IconButton onClick={toggle} size="small" sx={{ color: c.textSecondary }}>
              {isDark ? <LightIcon fontSize="small" /> : <DarkIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          {/* User Avatar Circle — shows role on hover */}
          <Tooltip title={`${user.username} · ${user.role} — Click to sign out`} arrow>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: '0.78rem',
                fontWeight: 800,
                bgcolor: CARE_THEME.primary,
                color: '#FFFFFF',
                cursor: 'pointer',
                border: `2px solid ${alpha(CARE_THEME.primary, 0.5)}`,
                boxShadow: `0 0 10px ${alpha(CARE_THEME.primary, 0.35)}`,
                '&:hover': { boxShadow: `0 0 16px ${alpha(CARE_THEME.primary, 0.6)}` },
              }}
              onClick={logout}
            >
              {initials}
            </Avatar>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: W, boxSizing: 'border-box' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: W,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: W, boxSizing: 'border-box' },
        }}
        open
      >
        {drawerContent}
      </Drawer>

      {/* Main Content Workspace */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { md: `calc(100% - ${W}px)` },
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          bgcolor: isDark ? CARE_THEME.dark.background : CARE_THEME.light.background,
        }}
      >
        <Toolbar />
        <Box sx={{ flex: 1, p: { xs: 2, md: 3 } }}>
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </ErrorBoundary>
        </Box>
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={<PageLoader />}>
            <Login />
          </Suspense>
        }
      />
      <Route element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="investigations" element={<Investigations />} />
        <Route path="investigations/:id" element={<InvestigationDetail />} />
        <Route path="evidence" element={<EvidenceRegister />} />
        <Route path="reference" element={<Reference />} />
        <Route path="governance" element={<Governance />} />
        <Route path="admin" element={<Admin />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

