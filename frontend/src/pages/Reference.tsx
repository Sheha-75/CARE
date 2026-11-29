import { useEffect, useState } from 'react';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box,
  Card, CardContent, Chip, Divider, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HubIcon from '@mui/icons-material/Hub';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ShieldIcon from '@mui/icons-material/Security';
import { api, errMsg, sevColor } from '../api';
import { useThemeMode, MONO } from '../theme';

interface MitreTechnique {
  id: string;
  name: string;
  tactic: string;
  detection: string;
  response: string;
}

interface PlaybookStep {
  phase: string;
  action: string;
  role: string;
}

interface Playbook {
  title: string;
  status: string;
  detectionIndicators: string[];
  triageConsiderations: string[];
  containmentObjectives: string[];
  evidenceToPreserve: string[];
  recoveryChecks: string[];
  steps: PlaybookStep[];
}

interface EscalationRule {
  severity: string;
  notifyParties: string;
  approval: string;
  target: string;
}

const TACTIC_COLORS: Record<string, string> = {
  'Initial Access': MONO.zinc400,
  'Execution': MONO.zinc500,
  'Persistence': MONO.zinc400,
  'Privilege Escalation': MONO.zinc500,
  'Defense Evasion': MONO.zinc500,
  'Credential Access': MONO.zinc300,
  'Discovery': MONO.zinc400,
  'Lateral Movement': MONO.zinc500,
  'Collection': MONO.zinc400,
  'Command and Control': MONO.zinc300,
  'Exfiltration': MONO.zinc300,
  'Impact': MONO.zinc300,
};

export default function Reference() {
  const theme = useTheme();
  const pal = theme.palette.primary.main;

  const [mitre, setMitre] = useState<Record<string, MitreTechnique>>({});
  const [books, setBooks] = useState<Record<string, Playbook>>({});
  const [esc, setEsc] = useState<EscalationRule[]>([]);
  const [err, setErr] = useState('');
  const [selectedTactic, setSelectedTactic] = useState<string>('ALL');

  useEffect(() => {
    Promise.all([
      api.get('/api/mitre'),
      api.get('/api/playbooks'),
      api.get('/api/playbooks/escalation'),
    ])
      .then(([m, b, e]) => {
        setMitre(m.data);
        setBooks(b.data);
        setEsc(e.data);
      })
      .catch((x) => setErr(errMsg(x)));
  }, []);

  const tactics = ['ALL', ...Array.from(new Set(Object.values(mitre).map((t) => t.tactic)))];

  const filteredMitre = Object.entries(mitre).filter(
    ([, t]) => selectedTactic === 'ALL' || t.tactic === selectedTactic
  );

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
              <HubIcon sx={{ color: pal, fontSize: 26 }} />
              <Typography variant="h5" fontWeight={800}>
                MITRE ATT&amp;CK &amp; IR Playbooks
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Defensive knowledge base, threat mappings &amp; standardized operational procedures
            </Typography>
          </Box>
          <Chip
            icon={<ShieldIcon />}
            label="Enterprise Matrix v14"
            sx={{ bgcolor: alpha(pal, 0.1), color: pal, fontWeight: 700 }}
          />
        </Box>
      </motion.div>

      {err && <Alert severity="error">{err}</Alert>}

      <Alert severity="info" sx={{ borderRadius: 2 }}>
        Reference content for incident responders. Technique mappings serve as candidate triage leads; playbooks reflect verified organizational containment guidelines.
      </Alert>

      {/* MITRE ATT&CK TECHNIQUES SECTION */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Box>
              <Typography fontWeight={800} variant="subtitle1">
                MITRE ATT&amp;CK Knowledge Base
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {filteredMitre.length} mapped techniques
              </Typography>
            </Box>

            {/* Tactic Filters */}
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.5}>
              {tactics.map((tac) => (
                <Chip
                  key={tac}
                  label={tac}
                  size="small"
                  onClick={() => setSelectedTactic(tac)}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    bgcolor: selectedTactic === tac ? pal : 'action.hover',
                    color: selectedTactic === tac ? (theme.palette.mode === 'dark' ? '#000' : '#fff') : 'text.primary',
                  }}
                />
              ))}
            </Stack>
          </Box>

          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Pattern</TableCell>
                  <TableCell>Technique</TableCell>
                  <TableCell>Tactic</TableCell>
                  <TableCell>Detection Guidance</TableCell>
                  <TableCell>Response Guidance</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredMitre.map(([k, t]) => {
                  const tColor = TACTIC_COLORS[t.tactic] ?? pal;
                  return (
                    <TableRow key={k} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, color: pal }}>
                        {k}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        <Typography variant="body2" fontWeight={700}>
                          {t.id}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {t.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={t.tactic}
                          sx={{
                            bgcolor: alpha(tColor, 0.12),
                            color: tColor,
                            border: `1px solid ${alpha(tColor, 0.3)}`,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            height: 22,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                        {t.detection}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                        {t.response}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>

      {/* INCIDENT RESPONSE PLAYBOOKS SECTION */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <MenuBookIcon sx={{ color: pal, fontSize: 22 }} />
          <Typography fontWeight={800} variant="h6">
            Incident Response Playbooks
          </Typography>
        </Box>

        <Stack spacing={1.5}>
          {Object.entries(books).map(([sc, pb]) => (
            <Accordion
              key={sc}
              disableGutters
              sx={{
                borderRadius: '12px !important',
                border: `1px solid ${alpha(pal, 0.15)}`,
                overflow: 'hidden',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <Typography fontWeight={700}>{pb.title}</Typography>
                  <Chip
                    size="small"
                    label={sc}
                    sx={{ bgcolor: alpha(pal, 0.1), color: pal, fontSize: '0.68rem', height: 20 }}
                  />
                  <Chip
                    size="small"
                    label={pb.status}
                    color="warning"
                    variant="outlined"
                    sx={{ fontSize: '0.68rem', height: 20 }}
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                <Divider sx={{ mb: 2 }} />

                {/* 5 Operational Objectives */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(auto-fit, minmax(200px, 1fr))' }, gap: 2, mb: 3 }}>
                  {[
                    ['Detection Indicators', pb.detectionIndicators],
                    ['Triage Considerations', pb.triageConsiderations],
                    ['Containment Objectives', pb.containmentObjectives],
                    ['Evidence to Preserve', pb.evidenceToPreserve],
                    ['Recovery Checks', pb.recoveryChecks],
                  ].map(([title, items]) => (
                    <Box key={title as string} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                      <Typography fontWeight={700} variant="caption" sx={{ color: pal, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                        {title as string}
                      </Typography>
                      <ul style={{ margin: 0, paddingLeft: 16 }}>
                        {(items as string[]).map((i) => (
                          <li key={i}>
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                              {i}
                            </Typography>
                          </li>
                        ))}
                      </ul>
                    </Box>
                  ))}
                </Box>

                {/* Step Progression Table */}
                <Typography fontWeight={700} variant="subtitle2" sx={{ mb: 1 }}>
                  Phased Playbook Procedure
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: 180 }}>Phase</TableCell>
                      <TableCell>Action Required</TableCell>
                      <TableCell sx={{ width: 140 }}>Assigned Role</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pb.steps.map((s, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                          <Chip size="small" label={String(s.phase).replace(/_/g, ' ')} variant="outlined" sx={{ fontSize: '0.65rem' }} />
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.82rem' }}>{s.action}</TableCell>
                        <TableCell sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                          <Chip size="small" label={s.role} sx={{ fontSize: '0.65rem', height: 20 }} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Box>

      {/* SEVERITY ESCALATION SLA MATRIX */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <WarningAmberIcon sx={{ color: theme.palette.warning.main, fontSize: 22 }} />
            <Box>
              <Typography fontWeight={800} variant="subtitle1">
                Enterprise Incident Escalation &amp; SLA Matrix
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Governance, notification thresholds &amp; mandatory sign-off requirements
              </Typography>
            </Box>
          </Box>

          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Severity Level</TableCell>
                  <TableCell>Notification Parties</TableCell>
                  <TableCell>Approval Authority</TableCell>
                  <TableCell>Target Containment SLA</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {esc.map((e) => (
                  <TableRow key={e.severity} hover>
                    <TableCell>
                      <Chip size="small" label={e.severity} color={sevColor(e.severity)} sx={{ fontWeight: 800 }} />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.82rem', fontWeight: 500 }}>{e.notifyParties}</TableCell>
                    <TableCell sx={{ fontSize: '0.82rem' }}>
                      <Chip size="small" label={e.approval} variant="outlined" sx={{ fontSize: '0.7rem' }} />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: pal, fontSize: '0.82rem' }}>
                      {e.target}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
