import React, { useState } from 'react';
import { Box, Typography, Chip, Stack } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { useThemeMode, MONO } from '../theme';

// ==========================================
// 1. MONOCHROME SOC RADAR & TELEMETRY HUD
// ==========================================
export function SocRadarHud({ activeIncidents, criticalIncidents }: { activeIncidents: number; criticalIncidents: number }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 2.5,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: isDark ? MONO.carbon : MONO.white,
        border: `1px solid ${isDark ? MONO.zinc800 : MONO.zinc200}`,
        boxShadow: isDark
          ? '0 4px 20px rgba(0,0,0,0.5)'
          : '0 2px 12px rgba(0,0,0,0.04)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      {/* Precision Micro Dot Pattern */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: isDark ? 0.04 : 0.03,
          backgroundImage: `radial-gradient(circle at 50% 50%, ${isDark ? '#fff' : '#000'} 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }}
      />

      {/* Left: SOC Telemetry Badge */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, zIndex: 1 }}>
        {/* Animated Sonar Radar Pulse */}
        <Box sx={{ position: 'relative', width: 48, height: 48, display: 'grid', placeItems: 'center' }}>
          <motion.div
            animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: `1.5px solid ${isDark ? '#ffffff' : '#09090b'}`,
            }}
          />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: `conic-gradient(from 0deg, transparent 70%, ${isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'} 100%)`,
            }}
          />
          <Box
            sx={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              bgcolor: isDark ? '#ffffff' : '#09090b',
              display: 'grid',
              placeItems: 'center',
              zIndex: 2,
            }}
          >
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: isDark ? '#09090b' : '#ffffff' }} />
          </Box>
        </Box>

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              SOC LIVE TELEMETRY
            </Typography>
            <Chip
              size="small"
              label={criticalIncidents > 0 ? 'CRITICAL' : activeIncidents > 0 ? 'ELEVATED' : 'STABLE'}
              sx={{
                bgcolor: isDark ? MONO.zinc800 : MONO.zinc100,
                color: isDark ? '#ffffff' : '#09090b',
                fontWeight: 700,
                fontSize: '0.68rem',
                border: `1px solid ${isDark ? MONO.zinc700 : MONO.zinc300}`,
              }}
            />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
            Continuous threat correlation &amp; incident reconstruction engine active
          </Typography>
        </Box>
      </Box>

      {/* Right: Clean Telemetry Pills with Perfect Contrast */}
      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ zIndex: 1 }}>
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: 2,
            bgcolor: isDark ? MONO.zinc800 : MONO.zinc100,
            border: `1px solid ${isDark ? MONO.zinc700 : MONO.zinc200}`,
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 600 }}>
            Active Threats
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} sx={{ color: isDark ? '#ffffff' : '#09090b' }}>
            {activeIncidents} Active
          </Typography>
        </Box>

        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: 2,
            bgcolor: isDark ? MONO.zinc800 : MONO.zinc100,
            border: `1px solid ${isDark ? MONO.zinc700 : MONO.zinc200}`,
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 600 }}>
            Critical Alerts
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} sx={{ color: isDark ? '#ffffff' : '#09090b' }}>
            {criticalIncidents} Critical
          </Typography>
        </Box>

        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: 2,
            bgcolor: isDark ? MONO.zinc800 : MONO.zinc100,
            border: `1px solid ${isDark ? MONO.zinc700 : MONO.zinc200}`,
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 600 }}>
            Engine State
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} sx={{ color: isDark ? '#ffffff' : '#09090b' }}>
            100% ONLINE
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

// ==========================================
// 2. MONOCHROME SEVERITY DONUT CHART
// ==========================================
interface DonutData {
  label: string;
  value: number;
  color: string;
}

export function SeverityDonutChart({ data, total }: { data: DonutData[]; total: number }) {
  const [hovered, setHovered] = useState<DonutData | null>(null);
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const size = 180;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;
  const effectiveTotal = Math.max(1, total);

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifyContent: 'center', gap: 3, py: 1 }}>
      <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isDark ? MONO.zinc800 : MONO.zinc200}
            strokeWidth={strokeWidth}
          />
          {data.map((slice) => {
            const pct = slice.value / effectiveTotal;
            const strokeDasharray = `${pct * circumference} ${circumference}`;
            const strokeDashoffset = -currentOffset;
            currentOffset += pct * circumference;

            if (slice.value === 0) return null;

            return (
              <motion.circle
                key={slice.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={hovered?.label === slice.label ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ cursor: 'pointer', transition: 'stroke-width 0.2s' }}
                onMouseEnter={() => setHovered(slice)}
                onMouseLeave={() => setHovered(null)}
                initial={{ strokeDasharray: `0 ${circumference}` }}
                animate={{ strokeDasharray }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            );
          })}
        </svg>

        {/* Center Readout */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 700 }}>
            {hovered ? hovered.label : 'TOTAL CASES'}
          </Typography>
          <Typography variant="h4" fontWeight={900} sx={{ color: isDark ? '#ffffff' : '#09090b', lineHeight: 1 }}>
            {hovered ? hovered.value : total}
          </Typography>
        </Box>
      </Box>

      {/* Legend */}
      <Stack spacing={1} sx={{ minWidth: 150 }}>
        {data.map((item) => (
          <Box
            key={item.label}
            onMouseEnter={() => setHovered(item)}
            onMouseLeave={() => setHovered(null)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              px: 1.5,
              py: 0.6,
              borderRadius: 1.5,
              cursor: 'pointer',
              bgcolor: hovered?.label === item.label
                ? (isDark ? MONO.zinc800 : MONO.zinc100)
                : 'transparent',
              transition: 'background 0.2s',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem', color: isDark ? MONO.zinc200 : MONO.black }}>
                {item.label}
              </Typography>
            </Box>
            <Typography variant="body2" fontWeight={800} sx={{ color: item.value > 0 ? (isDark ? '#fff' : '#000') : 'text.disabled' }}>
              {item.value}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

// ==========================================
// 3. MONOCHROME KILL CHAIN PIPELINE
// ==========================================
const KILL_CHAIN_STAGES = [
  { id: 'recon', label: '1. Recon', desc: 'OSINT & Scanning' },
  { id: 'weapon', label: '2. Weaponize', desc: 'Payload Prep' },
  { id: 'delivery', label: '3. Delivery', desc: 'Phishing Target' },
  { id: 'exploit', label: '4. Exploit', desc: 'Vuln Execution' },
  { id: 'install', label: '5. Install', desc: 'Persistence Hook' },
  { id: 'c2', label: '6. C2 Channel', desc: 'Control Channel' },
  { id: 'actions', label: '7. Actions', desc: 'Objective Target' },
];

export function AttackKillChainGraph({ currentStageIndex = 6 }: { currentStageIndex?: number }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Box sx={{ overflowX: 'auto', py: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 700, gap: 1 }}>
        {KILL_CHAIN_STAGES.map((st, i) => {
          const isActive = i <= currentStageIndex;
          const isLatest = i === currentStageIndex;

          return (
            <React.Fragment key={st.id}>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{ flex: 1, minWidth: 92 }}
              >
                <Box
                  sx={{
                    px: 1.25,
                    py: 1.5,
                    borderRadius: 2,
                    border: isLatest
                      ? `1.5px solid ${isDark ? '#ffffff' : '#09090b'}`
                      : `1px solid ${isActive ? (isDark ? MONO.zinc700 : MONO.zinc300) : (isDark ? MONO.zinc800 : MONO.zinc200)}`,
                    bgcolor: isLatest
                      ? (isDark ? MONO.zinc800 : MONO.zinc100)
                      : isActive
                        ? (isDark ? MONO.carbon : '#fcfcfc')
                        : 'transparent',
                    textAlign: 'center',
                    position: 'relative',
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={800}
                    sx={{
                      color: isActive ? (isDark ? '#ffffff' : '#09090b') : 'text.disabled',
                      fontSize: '0.68rem',
                      display: 'block',
                      textTransform: 'uppercase',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {st.label}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.62rem', display: 'block', mt: 0.25 }}>
                    {st.desc}
                  </Typography>
                </Box>
              </motion.div>

              {i < KILL_CHAIN_STAGES.length - 1 && (
                <Box sx={{ color: isDark ? MONO.zinc600 : MONO.zinc400, fontSize: '0.75rem', fontWeight: 700 }}>
                  ➔
                </Box>
              )}
            </React.Fragment>
          );
        })}
      </Box>
    </Box>
  );
}

// ==========================================
// 4. MONOCHROME NETWORK TOPOLOGY MAP
// ==========================================
export function NetworkThreatTopology() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const strokeColor = isDark ? '#ffffff' : '#09090b';
  const dashedColor = isDark ? MONO.zinc600 : MONO.zinc400;

  return (
    <Box
      sx={{
        width: '100%',
        height: 220,
        position: 'relative',
        borderRadius: 2,
        overflow: 'hidden',
        backgroundColor: isDark ? MONO.carbon : '#fcfcfc',
        border: `1px solid ${isDark ? MONO.zinc800 : MONO.zinc200}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 600 220" style={{ overflow: 'visible' }}>
        {/* Animated Monochrome Connection Lines */}
        <motion.line x1="80" y1="110" x2="220" y2="110" stroke={dashedColor} strokeWidth="1.5" strokeDasharray="4 4" animate={{ strokeDashoffset: [0, -16] }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }} />
        <motion.line x1="220" y1="110" x2="360" y2="60" stroke={strokeColor} strokeWidth="2" strokeDasharray="4 4" animate={{ strokeDashoffset: [0, -16] }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }} />
        <motion.line x1="220" y1="110" x2="360" y2="160" stroke={dashedColor} strokeWidth="1.5" strokeDasharray="4 4" />
        <motion.line x1="360" y1="60" x2="520" y2="110" stroke={strokeColor} strokeWidth="2" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.8 }} />

        {/* Node 1: Threat Origin C2 */}
        <g transform="translate(80, 110)">
          <circle r="22" fill={isDark ? MONO.zinc800 : MONO.zinc100} stroke={strokeColor} strokeWidth="1.5" />
          <circle r="6" fill={strokeColor} />
          <text y="36" textAnchor="middle" fill={strokeColor} fontSize="10" fontWeight="bold">EXT_C2_HOST</text>
          <text y="48" textAnchor="middle" fill={isDark ? MONO.zinc500 : MONO.zinc500} fontSize="8">198.51.100.44</text>
        </g>

        {/* Node 2: Border Firewall */}
        <g transform="translate(220, 110)">
          <rect x="-18" y="-18" width="36" height="36" rx="6" fill={isDark ? MONO.zinc800 : MONO.zinc100} stroke={strokeColor} strokeWidth="1.5" />
          <text y="5" textAnchor="middle" fill={strokeColor} fontSize="12">🛡️</text>
          <text y="34" textAnchor="middle" fill={strokeColor} fontSize="10" fontWeight="bold">EDGE_FIREWALL</text>
          <text y="46" textAnchor="middle" fill={isDark ? MONO.zinc500 : MONO.zinc500} fontSize="8">IDS Active</text>
        </g>

        {/* Node 3: Breached Server */}
        <g transform="translate(360, 60)">
          <motion.circle r="24" fill={isDark ? MONO.zinc800 : MONO.zinc200} stroke={strokeColor} strokeWidth="2" animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
          <rect x="-12" y="-12" width="24" height="24" rx="4" fill={strokeColor} />
          <text y="4" textAnchor="middle" fill={isDark ? '#000' : '#fff'} fontSize="11" fontWeight="bold">!</text>
          <text y="34" textAnchor="middle" fill={strokeColor} fontSize="10" fontWeight="bold">CORP-SRV-01</text>
          <text y="46" textAnchor="middle" fill={isDark ? MONO.zinc400 : MONO.zinc600} fontSize="8">[BREACHED]</text>
        </g>

        {/* Node 4: Isolated Workstation */}
        <g transform="translate(360, 160)">
          <circle r="18" fill={isDark ? MONO.zinc900 : MONO.zinc100} stroke={dashedColor} strokeWidth="1.5" />
          <text y="5" textAnchor="middle" fill={strokeColor} fontSize="11">💻</text>
          <text y="32" textAnchor="middle" fill={strokeColor} fontSize="10" fontWeight="bold">SECURE_WS</text>
          <text y="44" textAnchor="middle" fill={isDark ? MONO.zinc500 : MONO.zinc500} fontSize="8">Quarantined</text>
        </g>

        {/* Node 5: CARE Forensic Vault */}
        <g transform="translate(520, 110)">
          <circle r="26" fill={isDark ? MONO.zinc800 : MONO.zinc100} stroke={strokeColor} strokeWidth="2" />
          <circle r="12" fill={strokeColor} />
          <text y="4" textAnchor="middle" fill={isDark ? '#000' : '#fff'} fontSize="11">🔒</text>
          <text y="36" textAnchor="middle" fill={strokeColor} fontSize="10" fontWeight="bold">CARE_VAULT</text>
          <text y="48" textAnchor="middle" fill={isDark ? MONO.zinc400 : MONO.zinc600} fontSize="8">AES-256 Storage</text>
        </g>
      </svg>
    </Box>
  );
}

// ==========================================
// 5. MONOCHROME FORENSIC STORAGE CAPACITY GAUGE
// ==========================================
export function EvidenceStorageGauge({ totalBytes, legalHoldCount }: { totalBytes: number; legalHoldCount: number }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const maxQuota = 5 * 1024 * 1024 * 1024;
  const pct = Math.min(100, Math.max(2, (totalBytes / maxQuota) * 100));

  function fmtBytes(b: number): string {
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
    return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2.5,
        p: 2,
        borderRadius: 2,
        bgcolor: isDark ? MONO.carbon : '#fcfcfc',
        border: `1px solid ${isDark ? MONO.zinc800 : MONO.zinc200}`,
      }}
    >
      <Box sx={{ position: 'relative', width: 60, height: 60, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
        <svg width="60" height="60" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="24" fill="none" stroke={isDark ? MONO.zinc800 : MONO.zinc200} strokeWidth="5" />
          <motion.circle
            cx="30"
            cy="30"
            r="24"
            fill="none"
            stroke={isDark ? '#ffffff' : '#09090b'}
            strokeWidth="5"
            strokeDasharray={`${(pct / 100) * 150.8} 150.8`}
            strokeLinecap="round"
            transform="rotate(-90 30 30)"
            initial={{ strokeDasharray: '0 150.8' }}
            animate={{ strokeDasharray: `${(pct / 100) * 150.8} 150.8` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <Typography variant="caption" fontWeight={800} sx={{ position: 'absolute', fontSize: '0.72rem', color: isDark ? '#fff' : '#000' }}>
          {pct.toFixed(0)}%
        </Typography>
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.04em' }}>
          Forensic Vault Storage
        </Typography>
        <Typography variant="subtitle1" fontWeight={800} sx={{ color: isDark ? '#ffffff' : '#09090b', lineHeight: 1.2 }}>
          {fmtBytes(totalBytes)} <Typography component="span" variant="caption" color="text.secondary">/ 5 GB Quota</Typography>
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
          <Chip
            size="small"
            label={`${legalHoldCount} Locked`}
            sx={{
              height: 20,
              fontSize: '0.65rem',
              bgcolor: isDark ? MONO.zinc800 : MONO.zinc100,
              color: isDark ? '#fff' : '#000',
              fontWeight: 700,
            }}
          />
          <Chip
            size="small"
            label="SHA-256 Verifiable"
            variant="outlined"
            sx={{
              height: 20,
              fontSize: '0.65rem',
              color: 'text.secondary',
              borderColor: isDark ? MONO.zinc700 : MONO.zinc300,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}

