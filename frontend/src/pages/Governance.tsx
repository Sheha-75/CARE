import { useEffect, useState } from 'react';
import {
  Alert, Box, Card, CardContent, Chip, LinearProgress,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import GavelIcon from '@mui/icons-material/Gavel';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PolicyIcon from '@mui/icons-material/Policy';
import { api, errMsg } from '../api';

interface Control {
  framework: string;
  reference: string;
  topic: string;
  careFeature: string;
  coverage: string;
}

const color = (c: string): 'success' | 'warning' | 'default' =>
  c.startsWith('Supported') ? 'success' : c === 'Partial' ? 'warning' : 'default';

export default function Governance() {
  const theme = useTheme();
  const pal = theme.palette.primary.main;

  const [rows, setRows] = useState<Control[]>([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get('/api/governance/controls')
      .then((r) => setRows(r.data))
      .catch((e) => setErr(errMsg(e)));
  }, []);

  const groups: Record<string, Control[]> = rows.reduce<Record<string, Control[]>>(
    (m, r) => ((m[r.framework] ??= []).push(r), m),
    {}
  );

  const totalControls = rows.length;
  const fullySupported = rows.filter((r) => r.coverage.startsWith('Supported')).length;
  const partialSupported = rows.filter((r) => r.coverage === 'Partial').length;
  const complianceScore = totalControls > 0 ? Math.round(((fullySupported + partialSupported * 0.5) / totalControls) * 100) : 0;

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      {/* Header Banner */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <Box
          sx={{
            p: 2.5,
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(6, 15, 30, 0.9) 0%, rgba(13, 26, 48, 0.85) 100%)'
              : 'linear-gradient(135deg, #ffffff 0%, #edf4fc 100%)',
            border: `1px solid ${alpha(pal, 0.2)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <GavelIcon sx={{ color: pal, fontSize: 26 }} />
              <Typography variant="h5" fontWeight={800}>
                Regulatory &amp; Framework Governance
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Security control mapping against ISO/IEC 27001, NIST CSF 2.0 &amp; SOC 2 Type II
            </Typography>
          </Box>

          {/* Compliance Meter */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 1, borderRadius: 2, bgcolor: alpha(pal, 0.1), border: `1px solid ${alpha(pal, 0.25)}` }}>
            <VerifiedUserIcon sx={{ color: theme.palette.success.main, fontSize: 32 }} />
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}>
                Framework Alignment Index
              </Typography>
              <Typography variant="h6" fontWeight={900} sx={{ color: theme.palette.success.main, lineHeight: 1 }}>
                {complianceScore}% High Coverage
              </Typography>
            </Box>
          </Box>
        </Box>
      </motion.div>

      {err && <Alert severity="error">{err}</Alert>}

      <Alert severity="warning" sx={{ borderRadius: 2 }}>
        This mapping illustrates how CARE's digital forensics, chain of custody, and timeline analysis capabilities support recognized cybersecurity frameworks. It serves as an audit preparation guide.
      </Alert>

      {/* Control Framework Cards */}
      {Object.entries(groups).map(([fw, list], idx) => {
        const fwFull = list.filter((c) => c.coverage.startsWith('Supported')).length;
        const fwPct = Math.round((fwFull / list.length) * 100);

        return (
          <motion.div
            key={fw}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PolicyIcon sx={{ color: pal, fontSize: 20 }} />
                    <Typography fontWeight={800} variant="subtitle1">{fw}</Typography>
                    <Chip size="small" label={`${list.length} Controls`} sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }} />
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 200 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      {fwPct}% Supported
                    </Typography>
                    <LinearProgress variant="determinate" value={fwPct} sx={{ flex: 1 }} />
                  </Box>
                </Box>

                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ width: 140 }}>Reference</TableCell>
                        <TableCell sx={{ width: 220 }}>Topic / Domain</TableCell>
                        <TableCell>CARE Implemented Capability</TableCell>
                        <TableCell sx={{ width: 140 }}>Coverage Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {list.map((c) => (
                        <TableRow key={c.reference} hover>
                          <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: pal, fontSize: '0.78rem' }}>
                            {c.reference}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: '0.82rem' }}>
                            {c.topic}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                            {c.careFeature}
                          </TableCell>
                          <TableCell>
                            <Chip size="small" color={color(c.coverage)} label={c.coverage} sx={{ fontWeight: 700, fontSize: '0.68rem' }} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </Box>
  );
}
