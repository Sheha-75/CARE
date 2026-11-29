import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Stack, Step, StepLabel, Stepper, Tab, Tabs, Typography } from '@mui/material';
import { api, errMsg, fmt, PHASES, sevColor } from '../api';
import { useAuth } from '../auth';
import { useToast } from '../toast';
import { EvidenceTab, TimelineTab, ReconTab, IocTab, ResponseTab, CommsTab, ReviewTab, ReportTab } from './tabs';
import CaseDialog from './CaseForm';

export default function InvestigationDetail() {
  const { id } = useParams(); const toast = useToast(); const { canLead, canClose } = useAuth();
  const [c, setC] = useState<any>(null); const [err, setErr] = useState(''); const [tab, setTab] = useState(0); const [rev, setRev] = useState(0); const [editing, setEditing] = useState(false);
  const load = useCallback(() => { api.get(`/api/investigations/${id}`).then((r) => setC(r.data)).catch((e) => setErr(errMsg(e))); }, [id]);
  useEffect(load, [load]);
  const refresh = () => { load(); setRev((n) => n + 1); };

  const act = async (path: string, ok: string) => {
    try { await api.post(`/api/investigations/${id}/${path}`); toast(ok); refresh(); } catch (e) { toast(errMsg(e), 'error'); }
  };
  if (err) return <Alert severity="error">{err}</Alert>;
  if (!c) return <CircularProgress />;
  const closed = c.status === 'CLOSED';
  const idx = PHASES.indexOf(c.phase);
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box>
        <Typography variant="overline" color="text.secondary">{c.caseNumber}</Typography>
        <Typography variant="h5" fontWeight={700}>{c.title}</Typography>
        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap" useFlexGap>
          <Chip size="small" label={c.severity} color={sevColor(c.severity)} /><Chip size="small" label={`Priority ${c.priority}`} />
          <Chip size="small" label={c.status} variant="outlined" /><Chip size="small" label={c.scenario} variant="outlined" />
          {canLead && !closed && <Button size="small" onClick={() => setEditing(true)}>Edit details</Button>}
        </Stack>
      </Box>
      <Card><CardContent>
        <Typography color="text.secondary" mb={2}>{c.description || 'No description.'}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 1, mb: 2 }}>
          {[['Source', c.incidentSource], ['Affected system', c.affectedSystem], ['Investigator', c.assignedInvestigator], ['Occurred (UTC)', fmt(c.occurredAt)], ['Detected (UTC)', fmt(c.detectedAt)]].map(([k, v]) => (
            <Box key={k}><Typography variant="caption" color="text.secondary">{k}</Typography><Typography variant="body2">{v || '-'}</Typography></Box>
          ))}
        </Box>
        <Stepper activeStep={closed ? PHASES.length : idx} alternativeLabel sx={{ overflowX: 'auto' }}>
          {PHASES.map((p) => <Step key={p}><StepLabel>{p.replace(/_/g, ' ')}</StepLabel></Step>)}
        </Stepper>
        {!closed && (
          <Stack direction="row" spacing={1} mt={2}>
            {c.phase !== 'CLOSURE' && canLead && <Button variant="contained" onClick={() => act('advance', 'Phase advanced')}>Complete phase and advance</Button>}
            {c.phase === 'CLOSURE' && <Button variant="contained" color="success" onClick={() => act('close', 'Investigation closed')}>Close investigation</Button>}
          </Stack>
        )}
      </CardContent></Card>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
        {['Evidence', 'Timeline', 'Reconstruction & ATT&CK', 'Indicators', 'Incident response', 'Communications', 'Post-incident review', 'Report'].map((t) => <Tab key={t} label={t} />)}
      </Tabs>
      {tab === 0 && <EvidenceTab id={id!} rev={rev} closed={closed} onChange={refresh} />}
      {tab === 1 && <TimelineTab id={id!} rev={rev} />}
      {tab === 2 && <ReconTab id={id!} rev={rev} onChange={refresh} />}
      {tab === 3 && <IocTab id={id!} rev={rev} />}
      {tab === 4 && <ResponseTab id={id!} rev={rev} closed={closed} onChange={refresh} />}
      {tab === 5 && <CommsTab id={id!} rev={rev} closed={closed} onChange={refresh} />}
      {tab === 6 && <ReviewTab c={c} onChange={refresh} />}
      {tab === 7 && <ReportTab id={id!} rev={rev} />}
      <CaseDialog open={editing} initial={c} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); refresh(); }} />
    </Box>
  );
}
