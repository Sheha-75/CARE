import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import LayersIcon from '@mui/icons-material/Layers';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import StorageIcon from '@mui/icons-material/Storage';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import HubIcon from '@mui/icons-material/Hub';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ViewStreamIcon from '@mui/icons-material/ViewStream';
import CaseDialog from './CaseForm';
import {
  MetricCard,
  GlobalThreatActivity,
  InvestigationActivityChart,
  RecentInvestigationsCard,
  SecurityPostureCard,
  RecentIncidentsCard,
  TopAttackTypesCard,
  QuickActionsBar,
  NetworkBreachTopologyCard,
  TelemetryPillHud,
} from '../components/CareDesignSystem';
import { useThemeMode, CARE_THEME } from '../theme';

export default function Dashboard() {
  const nav = useNavigate();
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  const [openNewCase, setOpenNewCase] = useState(false);
  const [viewMode, setViewMode] = useState<'overview' | 'topology' | 'all'>('overview');

  return (
    <Box sx={{ display: 'grid', gap: 2.5, pb: 4 }}>
      {/* ROW 1: 4 TOP METRIC CARDS */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
        <MetricCard
          title="Active Investigations"
          value={12}
          change="+20%"
          isPositive={true}
          icon={<LayersIcon />}
        />
        <MetricCard
          title="High Risk"
          value={3}
          change="+50%"
          isNegativeAlert={true}
          icon={<WarningAmberIcon />}
        />
        <MetricCard
          title="Evidence Items"
          value={247}
          change="+12%"
          isPositive={true}
          icon={<StorageIcon />}
        />
        <MetricCard
          title="Open Responses"
          value={5}
          change="-17%"
          isPositive={false}
          icon={<VerifiedUserIcon />}
        />
      </Box>

      {/* VIEW SWITCHER / TELEMETRY STATUS BAR */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10B981', boxShadow: '0 0 6px #10B981' }} />
          <Typography variant="caption" sx={{ color: c.textSecondary, fontWeight: 700 }}>
            COMMAND CONSOLE STREAM: <span style={{ color: c.textPrimary }}>REAL-TIME TELEMETRY CONNECTED</span>
          </Typography>
        </Box>

        <ButtonGroup size="small" variant="outlined" sx={{ bgcolor: isDark ? '#111827' : '#FFFFFF' }}>
          <Button
            startIcon={<DashboardIcon sx={{ fontSize: 16 }} />}
            onClick={() => setViewMode('overview')}
            variant={viewMode === 'overview' ? 'contained' : 'outlined'}
            sx={{
              bgcolor: viewMode === 'overview' ? `${CARE_THEME.primary} !important` : 'transparent',
              borderColor: `${c.border} !important`,
              color: viewMode === 'overview' ? '#FFFFFF' : c.textSecondary,
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            Command Center
          </Button>
          <Button
            startIcon={<HubIcon sx={{ fontSize: 16 }} />}
            onClick={() => setViewMode('topology')}
            variant={viewMode === 'topology' ? 'contained' : 'outlined'}
            sx={{
              bgcolor: viewMode === 'topology' ? `${CARE_THEME.primary} !important` : 'transparent',
              borderColor: `${c.border} !important`,
              color: viewMode === 'topology' ? '#FFFFFF' : c.textSecondary,
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            Breach Topology & HUD
          </Button>
          <Button
            startIcon={<ViewStreamIcon sx={{ fontSize: 16 }} />}
            onClick={() => setViewMode('all')}
            variant={viewMode === 'all' ? 'contained' : 'outlined'}
            sx={{
              bgcolor: viewMode === 'all' ? `${CARE_THEME.primary} !important` : 'transparent',
              borderColor: `${c.border} !important`,
              color: viewMode === 'all' ? '#FFFFFF' : c.textSecondary,
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            All Panels
          </Button>
        </ButtonGroup>
      </Box>

      {/* BREACH TOPOLOGY & HUD (WHEN IN 'topology' OR 'all' MODE) */}
      {(viewMode === 'topology' || viewMode === 'all') && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            <TelemetryPillHud />
            <NetworkBreachTopologyCard />
          </Box>
        </motion.div>
      )}

      {/* CORE COMMAND CENTER ROWS (WHEN IN 'overview' OR 'all' MODE) */}
      {(viewMode === 'overview' || viewMode === 'all') && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            {/* ROW 2: 2 LARGE CARDS (Global Threat Activity + Investigation Activity) */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 2 }}>
              <GlobalThreatActivity />
              <InvestigationActivityChart />
            </Box>

            {/* ROW 3: RECENT INVESTIGATIONS & SECURITY POSTURE */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' }, gap: 2 }}>
              <RecentInvestigationsCard onViewAll={() => nav('/investigations')} />
              <SecurityPostureCard />
            </Box>

            {/* ROW 4: RECENT INCIDENTS & TOP ATTACK TYPES */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' }, gap: 2 }}>
              <RecentIncidentsCard onViewAll={() => nav('/investigations')} />
              <TopAttackTypesCard />
            </Box>
          </Box>
        </motion.div>
      )}

      {/* ROW 5: BOTTOM FLOATING QUICK ACTIONS BAR */}
      <QuickActionsBar
        onNewInvestigation={() => setOpenNewCase(true)}
        onUploadEvidence={() => nav('/evidence')}
        onReconstruct={() => nav('/reference')}
        onReport={() => nav('/investigations')}
        onPlaybooks={() => nav('/reference')}
      />

      <CaseDialog
        open={openNewCase}
        onClose={() => setOpenNewCase(false)}
        onSaved={(c) => {
          setOpenNewCase(false);
          nav(`/investigations/${c.id}`);
        }}
      />
    </Box>
  );
}

