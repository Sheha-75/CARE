import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Stack,
  Button, MenuItem, Select, FormControl,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { motion } from 'framer-motion';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import LayersIcon from '@mui/icons-material/Layers';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import StorageIcon from '@mui/icons-material/Storage';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import AddIcon from '@mui/icons-material/Add';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import HubIcon from '@mui/icons-material/Hub';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SecurityIcon from '@mui/icons-material/Security';
import { useThemeMode, CARE_THEME } from '../theme';

// ==========================================
// 1. STAT / METRIC CARD (Row 1)
// ==========================================
interface MetricCardProps {
  title: string;
  value: string | number;
  change: string;
  isPositive?: boolean;
  isNegativeAlert?: boolean;
  icon: React.ReactNode;
}

export function MetricCard({ title, value, change, isPositive = true, isNegativeAlert = false, icon }: MetricCardProps) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  return (
    <Card sx={{ flex: 1, minWidth: 220, position: 'relative', overflow: 'hidden' }}>
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 1.5,
                bgcolor: isDark ? '#1f2937' : '#F1F5F9',
                display: 'grid',
                placeItems: 'center',
                color: isNegativeAlert ? CARE_THEME.primary : c.textSecondary,
                '& svg': { fontSize: 18 },
              }}
            >
              {icon}
            </Box>
            <Typography variant="caption" sx={{ color: c.textSecondary, fontWeight: 600, fontSize: '0.78rem' }}>
              {title}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5 }}>
          <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1, color: c.textPrimary }}>
            {value}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
            {isNegativeAlert ? (
              <Typography variant="caption" sx={{ color: CARE_THEME.primary, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 13, mr: 0.25 }} />
                {change}
              </Typography>
            ) : isPositive ? (
              <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 13, mr: 0.25 }} />
                {change}
              </Typography>
            ) : (
              <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                <TrendingDownIcon sx={{ fontSize: 13, mr: 0.25 }} />
                {change}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: c.neutral, fontSize: '0.65rem' }}>
              vs. previous 30 days
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 2. GLOBAL THREAT ACTIVITY (World Map + Top Sources)
// ==========================================
export function GlobalThreatActivity() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;
  const [region, setRegion] = useState('ALL');

  const sources = [
    { country: 'United States', pct: 28 },
    { country: 'China', pct: 17 },
    { country: 'Russia', pct: 11 },
    { country: 'Germany', pct: 6 },
    { country: 'Others', pct: 38 },
  ];

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography fontWeight={800} variant="subtitle1" sx={{ lineHeight: 1.2 }}>
              Global Threat Activity
            </Typography>
            <Typography variant="caption" sx={{ color: c.textSecondary }}>
              Attack events by source (last 30 days)
            </Typography>
          </Box>
          <FormControl size="small">
            <Select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              sx={{
                fontSize: '0.75rem',
                height: 28,
                bgcolor: isDark ? '#1F2937' : '#F8FAFC',
                '& fieldset': { borderColor: c.border },
              }}
            >
              <MenuItem value="ALL" sx={{ fontSize: '0.75rem' }}>All Regions</MenuItem>
              <MenuItem value="NA" sx={{ fontSize: '0.75rem' }}>North America</MenuItem>
              <MenuItem value="EU" sx={{ fontSize: '0.75rem' }}>Europe</MenuItem>
              <MenuItem value="APAC" sx={{ fontSize: '0.75rem' }}>Asia Pacific</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, gap: 2, alignItems: 'center', flex: 1 }}>
          {/* World Map SVG Vector */}
          <Box sx={{ position: 'relative', width: '100%', height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 500 240" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <radialGradient id="hotspotGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#9B1B30" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#9B1B30" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Simplified World Continents (Stylized Vector Shapes) */}
              {/* North America */}
              <path
                d="M40,50 L110,40 L160,70 L150,110 L100,120 L80,100 L40,80 Z"
                fill={CARE_THEME.primary}
                fillOpacity={isDark ? 0.45 : 0.25}
                stroke={CARE_THEME.primary}
                strokeWidth="1"
              />
              {/* South America */}
              <path
                d="M120,130 L160,140 L150,210 L120,180 Z"
                fill={isDark ? '#334155' : '#CBD5E1'}
                stroke={isDark ? '#475569' : '#94A3B8'}
                strokeWidth="0.8"
              />
              {/* Europe */}
              <path
                d="M230,45 L280,40 L270,80 L230,75 Z"
                fill={CARE_THEME.primary}
                fillOpacity={isDark ? 0.35 : 0.2}
                stroke={CARE_THEME.primary}
                strokeWidth="1"
              />
              {/* Africa */}
              <path
                d="M220,85 L280,90 L270,170 L240,180 L220,130 Z"
                fill={isDark ? '#334155' : '#CBD5E1'}
                stroke={isDark ? '#475569' : '#94A3B8'}
                strokeWidth="0.8"
              />
              {/* Russia & Asia */}
              <path
                d="M285,35 L420,30 L450,70 L380,90 L320,80 L285,60 Z"
                fill={CARE_THEME.primary}
                fillOpacity={isDark ? 0.5 : 0.3}
                stroke={CARE_THEME.primary}
                strokeWidth="1.2"
              />
              {/* China & East Asia */}
              <path
                d="M340,90 L430,90 L410,140 L350,130 Z"
                fill={CARE_THEME.primary}
                fillOpacity={isDark ? 0.6 : 0.35}
                stroke={CARE_THEME.primary}
                strokeWidth="1.2"
              />
              {/* Australia */}
              <path
                d="M380,160 L440,165 L430,200 L370,190 Z"
                fill={isDark ? '#334155' : '#CBD5E1'}
                stroke={isDark ? '#475569' : '#94A3B8'}
                strokeWidth="0.8"
              />

              {/* Pulsing Threat Hotspots */}
              {/* US Hotspot */}
              <g transform="translate(100, 75)">
                <circle r="12" fill="url(#hotspotGlow)" />
                <circle r="4" fill={CARE_THEME.primary} />
              </g>
              {/* China Hotspot */}
              <g transform="translate(380, 110)">
                <circle r="14" fill="url(#hotspotGlow)" />
                <circle r="4" fill={CARE_THEME.primary} />
              </g>
              {/* Russia Hotspot */}
              <g transform="translate(340, 55)">
                <circle r="10" fill="url(#hotspotGlow)" />
                <circle r="3.5" fill={CARE_THEME.primary} />
              </g>
              {/* Germany Hotspot */}
              <g transform="translate(250, 60)">
                <circle r="8" fill="url(#hotspotGlow)" />
                <circle r="3" fill={CARE_THEME.primary} />
              </g>
            </svg>
          </Box>

          {/* Top Sources Progress Bars */}
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: c.textSecondary, mb: 1, display: 'block', fontSize: '0.72rem' }}>
              Top Sources
            </Typography>
            <Stack spacing={1}>
              {sources.map((s) => (
                <Box key={s.country}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 600, color: c.textPrimary }}>
                      {s.country}
                    </Typography>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 700, color: c.textPrimary }}>
                      {s.pct}%
                    </Typography>
                  </Box>
                  <Box sx={{ width: '100%', height: 5, borderRadius: 3, bgcolor: isDark ? '#1F2937' : '#E2E8F0', overflow: 'hidden' }}>
                    <Box
                      sx={{
                        width: `${s.pct}%`,
                        height: '100%',
                        borderRadius: 3,
                        bgcolor: s.country === 'Others' ? (isDark ? '#475569' : '#94A3B8') : CARE_THEME.primary,
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Stack>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 3. INVESTIGATION ACTIVITY (Area Line Chart)
// ==========================================
export function InvestigationActivityChart() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;
  const [period, setPeriod] = useState('30');

  const dataPoints = [
    { label: 'Sep 1', val: 5, x: 20, y: 140 },
    { label: 'Sep 7', val: 9, x: 100, y: 108 },
    { label: 'Sep 14', val: 8, x: 180, y: 116 },
    { label: 'Sep 21', val: 14, x: 260, y: 68 },
    { label: 'Sep 28', val: 18, x: 340, y: 36 },
  ];

  const pathD = 'M20,140 L100,108 L180,116 L260,68 L340,36';
  const areaD = 'M20,140 L100,108 L180,116 L260,68 L340,36 L340,170 L20,170 Z';

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography fontWeight={800} variant="subtitle1" sx={{ lineHeight: 1.2 }}>
              Investigation Activity
            </Typography>
            <Typography variant="caption" sx={{ color: c.textSecondary }}>
              Investigations over time
            </Typography>
          </Box>
          <FormControl size="small">
            <Select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              sx={{
                fontSize: '0.75rem',
                height: 28,
                bgcolor: isDark ? '#1F2937' : '#F8FAFC',
                '& fieldset': { borderColor: c.border },
              }}
            >
              <MenuItem value="30" sx={{ fontSize: '0.75rem' }}>Last 30 Days</MenuItem>
              <MenuItem value="7" sx={{ fontSize: '0.75rem' }}>Last 7 Days</MenuItem>
              <MenuItem value="90" sx={{ fontSize: '0.75rem' }}>Last 90 Days</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ position: 'relative', width: '100%', height: 180, flex: 1, display: 'flex', alignItems: 'center' }}>
          <svg viewBox="0 0 380 190" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="careAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9B1B30" stopOpacity={isDark ? 0.35 : 0.25} />
                <stop offset="100%" stopColor="#9B1B30" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* Gridlines & Y-Axis values */}
            {[
              { val: 20, y: 20 },
              { val: 16, y: 50 },
              { val: 12, y: 80 },
              { val: 8, y: 110 },
              { val: 4, y: 140 },
              { val: 0, y: 170 },
            ].map((g) => (
              <g key={g.val}>
                <text x="5" y={g.y + 3} fill={c.textSecondary} fontSize="8" textAnchor="start">
                  {g.val}
                </text>
                <line
                  x1="18"
                  y1={g.y}
                  x2="360"
                  y2={g.y}
                  stroke={isDark ? '#1F2937' : '#E2E8F0'}
                  strokeWidth="0.8"
                />
              </g>
            ))}

            {/* Gradient Area Fill */}
            <path d={areaD} fill="url(#careAreaGrad)" />

            {/* Line Path */}
            <motion.path
              d={pathD}
              fill="none"
              stroke="#9B1B30"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />

            {/* Data Dots */}
            {dataPoints.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="3.5"
                fill="#ffffff"
                stroke="#9B1B30"
                strokeWidth="2"
              />
            ))}

            {/* X-Axis Dates */}
            {dataPoints.map((p, i) => (
              <text key={i} x={p.x} y="185" fill={c.textSecondary} fontSize="8" textAnchor="middle">
                {p.label}
              </text>
            ))}
          </svg>
        </Box>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 4. RECENT INVESTIGATIONS (Row 3, Left)
// ==========================================
export function RecentInvestigationsCard({ onViewAll }: { onViewAll: () => void }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  const cases = [
    {
      id: 'CARE-2026-000003',
      risk: 'High',
      riskColor: isDark ? c.riskHighBg : c.riskHighBg,
      riskText: isDark ? c.riskHighText : c.riskHighText,
      status: 'In Progress',
      date: 'Sep 15, 2026, 10:24 PM',
    },
    {
      id: 'CARE-2026-000002',
      risk: 'Medium',
      riskColor: isDark ? c.riskMedBg : c.riskMedBg,
      riskText: isDark ? c.riskMedText : c.riskMedText,
      status: 'Analysis',
      date: 'Sep 09, 2026, 04:17 PM',
    },
    {
      id: 'CARE-2026-000001',
      risk: 'Low',
      riskColor: isDark ? c.riskLowBg : c.riskLowBg,
      riskText: isDark ? c.riskLowText : c.riskLowText,
      status: 'Review',
      date: 'Sep 01, 2026, 11:02 AM',
    },
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography fontWeight={800} variant="subtitle1">
            Recent Investigations
          </Typography>
          <Button
            size="small"
            onClick={onViewAll}
            sx={{
              color: CARE_THEME.primary,
              fontWeight: 700,
              fontSize: '0.75rem',
              p: 0,
              '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
            }}
          >
            View All →
          </Button>
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
            <Box component="thead">
              <Box component="tr">
                {['Investigation ID', 'Risk', 'Status', 'Last Updated'].map((h) => (
                  <Box
                    key={h}
                    component="th"
                    sx={{
                      pb: 1,
                      textAlign: 'left',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: c.textSecondary,
                      borderBottom: `1px solid ${c.border}`,
                    }}
                  >
                    {h}
                  </Box>
                ))}
              </Box>
            </Box>
            <Box component="tbody">
              {cases.map((cs) => (
                <Box
                  key={cs.id}
                  component="tr"
                  sx={{
                    borderBottom: `1px solid ${c.border}`,
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <Box component="td" sx={{ py: 1.25, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <DescriptionOutlinedIcon sx={{ fontSize: 16, color: c.textSecondary }} />
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>
                      {cs.id}
                    </Typography>
                  </Box>
                  <Box component="td" sx={{ py: 1.25 }}>
                    <Chip
                      size="small"
                      label={cs.risk}
                      sx={{
                        bgcolor: cs.riskColor,
                        color: cs.riskText,
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        height: 20,
                      }}
                    />
                  </Box>
                  <Box component="td" sx={{ py: 1.25 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#38BDF8' }} />
                      <Typography variant="body2" sx={{ fontSize: '0.78rem' }}>
                        {cs.status}
                      </Typography>
                    </Box>
                  </Box>
                  <Box component="td" sx={{ py: 1.25, fontSize: '0.75rem', color: c.textSecondary }}>
                    {cs.date}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 5. SECURITY POSTURE (Speedometer Gauge)
// ==========================================
export function SecurityPostureCard() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography fontWeight={800} variant="subtitle1">
            Security Posture
          </Typography>
          <InfoOutlinedIcon sx={{ fontSize: 18, color: c.textSecondary, cursor: 'pointer' }} />
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', my: 'auto', py: 1 }}>
          {/* Speedometer Radial Semi-Circle */}
          <Box sx={{ position: 'relative', width: 200, height: 110, display: 'flex', justifyContent: 'center' }}>
            <svg width="200" height="110" viewBox="0 0 200 110">
              <defs>
                <linearGradient id="postureGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22C55E" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#9B1B30" />
                </linearGradient>
              </defs>

              {/* Background Arc */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke={isDark ? '#1F2937' : '#E2E8F0'}
                strokeWidth="14"
                strokeLinecap="round"
              />

              {/* Active Value Arc (Score: 72/100 -> ~130 deg) */}
              <motion.path
                d="M 20 100 A 80 80 0 0 1 162 55"
                fill="none"
                stroke="url(#postureGradient)"
                strokeWidth="14"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </svg>

            {/* Center Score Text */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 6,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography variant="h4" fontWeight={900} sx={{ lineHeight: 1, color: c.textPrimary }}>
                72<Typography component="span" variant="caption" sx={{ fontSize: '0.85rem', color: c.textSecondary }}>/100</Typography>
              </Typography>
              <Typography variant="caption" sx={{ color: '#F59E0B', fontWeight: 700, fontSize: '0.75rem', mt: 0.25 }}>
                Moderate Risk
              </Typography>
            </Box>
          </Box>

          <Typography variant="caption" sx={{ color: c.textSecondary, textAlign: 'center', mt: 1.5, maxWidth: 280, fontSize: '0.72rem' }}>
            Systems are generally secure. Address high-risk items to improve posture.
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 6. RECENT INCIDENTS (Row 4, Left)
// ==========================================
export function RecentIncidentsCard({ onViewAll }: { onViewAll: () => void }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  const incidents = [
    {
      title: 'Suspicious login from unknown IP',
      meta: 'Oct 29, 2026, 09:41 PM · CARE-2026-000003',
      color: '#EF4444',
      badge: 'High',
      badgeBg: isDark ? c.riskHighBg : c.riskHighBg,
      badgeText: isDark ? c.riskHighText : c.riskHighText,
    },
    {
      title: 'Multiple failed authentication attempts',
      meta: 'Oct 28, 2026, 06:12 PM · CARE-2026-000002',
      color: '#F59E0B',
      badge: 'Medium',
      badgeBg: isDark ? c.riskMedBg : c.riskMedBg,
      badgeText: isDark ? c.riskMedText : c.riskMedText,
    },
    {
      title: 'Anomalous process execution detected',
      meta: 'Oct 27, 2026, 02:06 PM · CARE-2026-000001',
      color: '#10B981',
      badge: 'Low',
      badgeBg: isDark ? c.riskLowBg : c.riskLowBg,
      badgeText: isDark ? c.riskLowText : c.riskLowText,
    },
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography fontWeight={800} variant="subtitle1">
            Recent Incidents
          </Typography>
          <Button
            size="small"
            onClick={onViewAll}
            sx={{
              color: CARE_THEME.primary,
              fontWeight: 700,
              fontSize: '0.75rem',
              p: 0,
              '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
            }}
          >
            View All →
          </Button>
        </Box>

        <Stack spacing={2}>
          {incidents.map((inc, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: inc.color, mt: 0.75, flexShrink: 0 }} />
                <Box>
                  <Typography variant="body2" fontWeight={700} sx={{ color: c.textPrimary, lineHeight: 1.2 }}>
                    {inc.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: c.textSecondary, fontSize: '0.7rem' }}>
                    {inc.meta}
                  </Typography>
                </Box>
              </Box>

              <Chip
                size="small"
                label={inc.badge}
                sx={{
                  bgcolor: inc.badgeBg,
                  color: inc.badgeText,
                  fontWeight: 700,
                  fontSize: '0.68rem',
                  height: 20,
                  flexShrink: 0,
                }}
              />
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 7. TOP ATTACK TYPES (Donut + Breakdown)
// ==========================================
export function TopAttackTypesCard() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;
  const [period, setPeriod] = useState('30');

  const attacks = [
    { label: 'Brute Force', pct: 32, color: '#9B1B30' },
    { label: 'Malware', pct: 24, color: '#F97316' },
    { label: 'Phishing', pct: 18, color: '#FBBF24' },
    { label: 'Exploit Attempt', pct: 14, color: '#475569' },
    { label: 'Unauthorized Access', pct: 12, color: isDark ? '#64748B' : '#94A3B8' },
  ];

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Typography fontWeight={800} variant="subtitle1">
            Top Attack Types
          </Typography>
          <FormControl size="small">
            <Select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              sx={{
                fontSize: '0.75rem',
                height: 28,
                bgcolor: isDark ? '#1F2937' : '#F8FAFC',
                '& fieldset': { borderColor: c.border },
              }}
            >
              <MenuItem value="30" sx={{ fontSize: '0.75rem' }}>Last 30 Days</MenuItem>
              <MenuItem value="7" sx={{ fontSize: '0.75rem' }}>Last 7 Days</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '130px 1fr' }, gap: 2, alignItems: 'center', my: 'auto' }}>
          {/* Donut Chart */}
          <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto', flexShrink: 0 }}>
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="46" fill="none" stroke={isDark ? '#1F2937' : '#E2E8F0'} strokeWidth="14" />
              {/* Segments */}
              <circle
                cx="60" cy="60" r="46" fill="none" stroke="#9B1B30" strokeWidth="14"
                strokeDasharray="92.4 289" strokeDashoffset="0" transform="rotate(-90 60 60)"
              />
              <circle
                cx="60" cy="60" r="46" fill="none" stroke="#F97316" strokeWidth="14"
                strokeDasharray="69.3 289" strokeDashoffset="-92.4" transform="rotate(-90 60 60)"
              />
              <circle
                cx="60" cy="60" r="46" fill="none" stroke="#FBBF24" strokeWidth="14"
                strokeDasharray="52 289" strokeDashoffset="-161.7" transform="rotate(-90 60 60)"
              />
              <circle
                cx="60" cy="60" r="46" fill="none" stroke="#475569" strokeWidth="14"
                strokeDasharray="40 289" strokeDashoffset="-213.7" transform="rotate(-90 60 60)"
              />
            </svg>

            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="subtitle2" fontWeight={900} sx={{ lineHeight: 1, color: c.textPrimary }}>
                1,248
              </Typography>
              <Typography variant="caption" sx={{ fontSize: '0.62rem', color: c.textSecondary }}>
                Events
              </Typography>
            </Box>
          </Box>

          {/* Breakdown List */}
          <Stack spacing={0.75}>
            {attacks.map((att) => (
              <Box key={att.label} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: att.color }} />
                  <Typography variant="caption" sx={{ fontSize: '0.72rem', color: c.textPrimary, fontWeight: 500 }}>
                    {att.label}
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', fontWeight: 700, color: c.textPrimary }}>
                  {att.pct}%
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 8. QUICK ACTIONS TOOLBAR (Row 5)
// ==========================================
export function QuickActionsBar({
  onNewInvestigation,
  onUploadEvidence,
  onReconstruct,
  onReport,
  onPlaybooks,
}: {
  onNewInvestigation: () => void;
  onUploadEvidence: () => void;
  onReconstruct: () => void;
  onReport: () => void;
  onPlaybooks: () => void;
}) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  return (
    <Card sx={{ p: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FlashOnIcon sx={{ color: CARE_THEME.primary, fontSize: 20 }} />
          <Box>
            <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.1 }}>
              Quick Actions
            </Typography>
            <Typography variant="caption" sx={{ color: c.textSecondary, fontSize: '0.68rem' }}>
              Common tasks for faster response.
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={onNewInvestigation}
            sx={{
              bgcolor: CARE_THEME.primary,
              fontSize: '0.78rem',
              fontWeight: 700,
              px: 2,
            }}
          >
            New Investigation
          </Button>

          <Button
            variant="outlined"
            size="small"
            startIcon={<UploadFileIcon />}
            onClick={onUploadEvidence}
            sx={{ fontSize: '0.78rem' }}
          >
            Upload Evidence
          </Button>

          <Button
            variant="outlined"
            size="small"
            startIcon={<HubIcon />}
            onClick={onReconstruct}
            sx={{ fontSize: '0.78rem' }}
          >
            Reconstruct Attack
          </Button>

          <Button
            variant="outlined"
            size="small"
            startIcon={<AssessmentIcon />}
            onClick={onReport}
            sx={{ fontSize: '0.78rem' }}
          >
            Generate Report
          </Button>

          <Button
            variant="outlined"
            size="small"
            startIcon={<SecurityIcon />}
            onClick={onPlaybooks}
            sx={{ fontSize: '0.78rem' }}
          >
            Incident Response
          </Button>
        </Stack>
      </Box>
    </Card>
  );
}

// ==========================================
// 9. SIDEBAR RED WAVE GRAPHIC (Bottom of Nav)
// ==========================================
export function SidebarWaveGraphic() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Box sx={{ width: '100%', height: 60, position: 'relative', overflow: 'hidden', opacity: isDark ? 0.6 : 0.4 }}>
      <svg width="100%" height="100%" viewBox="0 0 240 60" preserveAspectRatio="none">
        <motion.path
          d="M0,30 Q60,5 120,30 T240,30"
          fill="none"
          stroke="#9B1B30"
          strokeWidth="1.2"
          animate={{ d: [
            "M0,30 Q60,5 120,30 T240,30",
            "M0,30 Q60,55 120,30 T240,30",
            "M0,30 Q60,5 120,30 T240,30"
          ]}}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        />
        <motion.path
          d="M0,35 Q60,15 120,35 T240,35"
          fill="none"
          stroke="#9B1B30"
          strokeWidth="0.8"
          opacity="0.6"
          animate={{ d: [
            "M0,35 Q60,15 120,35 T240,35",
            "M0,35 Q60,45 120,35 T240,35",
            "M0,35 Q60,15 120,35 T240,35"
          ]}}
          transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
        />
      </svg>
    </Box>
  );
}

// ==========================================
// 10. NETWORK BREACH & FORENSIC VAULT TOPOLOGY CARD (Matching User Reference Image)
// ==========================================
export function NetworkBreachTopologyCard() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  return (
    <Card sx={{ p: 2.5, position: 'relative', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant="h6" fontWeight={800} sx={{ color: c.textPrimary, lineHeight: 1.2 }}>
            Network Breach & Forensic Vault Topology
          </Typography>
          <Typography variant="caption" sx={{ color: c.textSecondary, fontSize: '0.78rem' }}>
            Live threat vector visualization from external C2 to secure forensic storage
          </Typography>
        </Box>
        <Chip
          label="ENCRYPTED C2 DETECTED"
          size="small"
          sx={{
            bgcolor: isDark ? 'rgba(214, 40, 40, 0.2)' : '#FDE8E8',
            color: '#9B1B30',
            fontWeight: 800,
            fontSize: '0.68rem',
            border: '1px solid rgba(214, 40, 40, 0.4)',
            letterSpacing: '0.04em',
          }}
        />
      </Box>

      {/* Topology Canvas Container */}
      <Box
        sx={{
          width: '100%',
          minHeight: 260,
          borderRadius: 3,
          bgcolor: isDark ? '#080C11' : '#0B0F14', // Deep cyber dark canvas matching user screenshot
          p: 2,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.6)',
        }}
      >
        <svg width="100%" height="240" viewBox="0 0 780 240" style={{ overflow: 'visible', maxWidth: 900 }}>
          <defs>
            <radialGradient id="c2Glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#9B1B30" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#9B1B30" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="breachedGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="vaultGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Animated Connecting Streams */}
          {/* C2 to Edge Firewall (Dotted Cyan Stream) */}
          <motion.line
            x1="120" y1="120" x2="260" y2="120"
            stroke="#06B6D4" strokeWidth="2.5" strokeDasharray="6 6"
            animate={{ strokeDashoffset: [0, -24] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
          />

          {/* Firewall to Breached Server (Dotted Magenta/Red Stream) */}
          <motion.line
            x1="260" y1="120" x2="420" y2="70"
            stroke="#E11D48" strokeWidth="2.5" strokeDasharray="6 6"
            animate={{ strokeDashoffset: [0, -24] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
          />

          {/* Firewall to Quarantined Workstation (Dotted Purple/Blue Stream) */}
          <motion.line
            x1="260" y1="120" x2="420" y2="175"
            stroke="#818CF8" strokeWidth="2" strokeDasharray="6 6"
            animate={{ strokeDashoffset: [0, -24] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          />

          {/* Breached Server to Care Vault (Solid Cyan Stream) */}
          <line
            x1="420" y1="70" x2="600" y2="120"
            stroke="#06B6D4" strokeWidth="2" strokeOpacity="0.7"
          />
          <motion.circle
            r="4" fill="#06B6D4"
            animate={{ cx: [420, 600], cy: [70, 120], opacity: [1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          />

          {/* NODE 1: EXT_C2_HOST */}
          <g transform="translate(120, 120)" style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('EXT_C2_HOST')}>
            <motion.circle r="32" fill="url(#c2Glow)" animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }} transition={{ repeat: Infinity, duration: 2.5 }} />
            <circle r="22" fill="none" stroke="#E11D48" strokeWidth="2.5" />
            <circle r="14" fill="#E11D48" />
            <text y="42" textAnchor="middle" fill="#F43F5E" fontSize="11" fontWeight="800" letterSpacing="0.05em">EXT_C2_HOST</text>
            <text y="56" textAnchor="middle" fill="#94A3B8" fontSize="9">198.51.100.44</text>
          </g>

          {/* NODE 2: EDGE_FIREWALL */}
          <g transform="translate(260, 120)" style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('EDGE_FIREWALL')}>
            <rect x="-24" y="-24" width="48" height="48" rx="12" fill="#0E2338" stroke="#06B6D4" strokeWidth="2.5" />
            <path d="M-8,-8 L8,-8 L8,3 C8,9 0,14 0,14 C0,14 -8,9 -8,3 Z" fill="#06B6D4" opacity="0.9" />
            <text y="42" textAnchor="middle" fill="#06B6D4" fontSize="11" fontWeight="800" letterSpacing="0.05em">EDGE_FIREWALL</text>
            <text y="56" textAnchor="middle" fill="#94A3B8" fontSize="9">IDS Active</text>
          </g>

          {/* NODE 3: CORP-SRV-01 [BREACHED] */}
          <g transform="translate(420, 70)" style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('CORP-SRV-01')}>
            <motion.circle r="32" fill="url(#breachedGlow)" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} />
            <circle r="24" fill="#1C1017" stroke="#E11D48" strokeWidth="2.5" />
            <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#E11D48" />
            {/* Warning triangle icon */}
            <path d="M0,-8 L8,6 L-8,6 Z" fill="#FFFFFF" />
            <circle cx="0" cy="3" r="1" fill="#E11D48" />
            <line x1="0" y1="-3" x2="0" y2="0.5" stroke="#E11D48" strokeWidth="1.5" strokeLinecap="round" />
            <text y="42" textAnchor="middle" fill="#E11D48" fontSize="11" fontWeight="800" letterSpacing="0.05em">CORP-SRV-01</text>
            <text y="56" textAnchor="middle" fill="#FDA4AF" fontSize="9" fontWeight="700">[BREACHED]</text>
          </g>

          {/* NODE 4: SECURE_WS */}
          <g transform="translate(420, 175)" style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('SECURE_WS')}>
            <circle r="20" fill="#111827" stroke="#818CF8" strokeWidth="2" strokeDasharray="4 3" />
            {/* Laptop icon representation */}
            <rect x="-9" y="-6" width="18" height="11" rx="2" fill="#818CF8" />
            <rect x="-13" y="5" width="26" height="3" rx="1.5" fill="#818CF8" />
            <text y="38" textAnchor="middle" fill="#A5B4FC" fontSize="11" fontWeight="800" letterSpacing="0.05em">SECURE_WS</text>
            <text y="52" textAnchor="middle" fill="#94A3B8" fontSize="9">Quarantined</text>
          </g>

          {/* NODE 5: CARE_VAULT */}
          <g transform="translate(600, 120)" style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('CARE_VAULT')}>
            <motion.circle r="36" fill="url(#vaultGlow)" animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }} transition={{ repeat: Infinity, duration: 3 }} />
            <circle r="26" fill="#082F49" stroke="#06B6D4" strokeWidth="3" />
            <circle r="16" fill="#06B6D4" />
            {/* Lock icon */}
            <path d="M-4,-2 L-4,-5 C-4,-7.5 4,-7.5 4,-5 L4,-2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="-6" y="-2" width="12" height="9" rx="2" fill="#FFFFFF" />
            <circle cx="0" cy="2" r="1" fill="#082F49" />
            <text y="44" textAnchor="middle" fill="#22D3EE" fontSize="11" fontWeight="800" letterSpacing="0.05em">CARE_VAULT</text>
            <text y="58" textAnchor="middle" fill="#94A3B8" fontSize="9">AES-256 Storage</text>
          </g>
        </svg>

        {/* Selected Node Details Floating Pill */}
        {selectedNode && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 12,
              left: 16,
              right: 16,
              bgcolor: 'rgba(17, 24, 39, 0.95)',
              border: '1px solid rgba(214, 40, 40, 0.4)',
              borderRadius: 2,
              p: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Typography variant="caption" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
              Inspecting Target: <span style={{ color: '#06B6D4' }}>{selectedNode}</span> — Telemetry stream verified, cryptographic SHA-256 state locked.
            </Typography>
            <Button size="small" variant="text" onClick={() => setSelectedNode(null)} sx={{ color: '#94A3B8', fontSize: '0.7rem', p: 0, minWidth: 'auto' }}>
              Dismiss
            </Button>
          </Box>
        )}
      </Box>
    </Card>
  );
}

// ==========================================
// 11. TELEMETRY PILL HUD (Matching Screenshot media_1795936744032_847f480d)
// ==========================================
export function TelemetryPillHud() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
        p: 2,
        borderRadius: 2.5,
        bgcolor: isDark ? '#111827' : '#FFFFFF',
        border: `1px solid ${c.border}`,
      }}
    >
      <Box>
        <Typography variant="subtitle2" fontWeight={800} sx={{ color: c.textPrimary, lineHeight: 1.2 }}>
          Continuous threat correlation & Incident reconstruction stream active
        </Typography>
        <Typography variant="caption" sx={{ color: c.textSecondary, fontSize: '0.72rem' }}>
          Real-time packet capture, MITRE ATT&CK correlation, and automated evidentiary integrity
        </Typography>
      </Box>

      {/* 3 Status Pills */}
      <Stack direction="row" spacing={1.5} flexWrap="wrap">
        <Box
          sx={{
            px: 2.25,
            py: 1,
            borderRadius: 8,
            bgcolor: isDark ? '#1F2937' : '#2D3748',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ACTIVE THREATS
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#00D8F6', lineHeight: 1.1 }}>
            1 Active
          </Typography>
        </Box>

        <Box
          sx={{
            px: 2.25,
            py: 1,
            borderRadius: 8,
            bgcolor: isDark ? '#1F2937' : '#2D3748',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            CRITICAL ALERTS
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#00D8F6', lineHeight: 1.1 }}>
            0 Critical
          </Typography>
        </Box>

        <Box
          sx={{
            px: 2.25,
            py: 1,
            borderRadius: 8,
            bgcolor: isDark ? '#1F2937' : '#2D3748',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ENGINE STATE
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#00D8F6', lineHeight: 1.1 }}>
            100% ONLINE
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

