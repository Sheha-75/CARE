import { useEffect, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { api, errMsg, SCENARIOS, SEVERITIES } from '../api';
import { useToast } from '../toast';

const blank = { title: '', description: '', severity: 'MEDIUM', priority: 'MEDIUM', scenario: 'OTHER', assignedInvestigator: '', incidentSource: '', affectedSystem: '', occurredAt: '', detectedAt: '' };
const dt = (s?: string | null) => (s ? s.slice(0, 16) : '');

/** Create (no initial) or edit (initial = existing case) an investigation. */
export default function CaseDialog({ open, initial, onClose, onSaved }: { open: boolean; initial?: any; onClose: () => void; onSaved: (c: any) => void }) {
  const toast = useToast();
  const [f, setF] = useState<any>(blank); const [fe, setFe] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!open) return;
    setFe({});
    setF(initial ? { ...blank, ...initial, description: initial.description ?? '', assignedInvestigator: initial.assignedInvestigator ?? '', incidentSource: initial.incidentSource ?? '', affectedSystem: initial.affectedSystem ?? '', occurredAt: dt(initial.occurredAt), detectedAt: dt(initial.detectedAt) } : blank);
  }, [open, initial]);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    setFe({});
    const body: any = { title: f.title, description: f.description, severity: f.severity, priority: f.priority, scenario: f.scenario,
      assignedInvestigator: f.assignedInvestigator, incidentSource: f.incidentSource, affectedSystem: f.affectedSystem,
      occurredAt: f.occurredAt || null, detectedAt: f.detectedAt || null };
    try {
      const { data } = initial?.id ? await api.put(`/api/investigations/${initial.id}`, body) : await api.post('/api/investigations', body);
      toast(initial?.id ? 'Investigation updated' : `Created ${data.caseNumber}`);
      onSaved(data);
    } catch (e: any) { setFe(e?.response?.data?.fieldErrors ?? {}); toast(errMsg(e), 'error'); }
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{initial?.id ? `Edit ${initial.caseNumber}` : 'New investigation'}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: '12px !important', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <TextField label="Title" value={f.title} onChange={set('title')} required error={!!fe.title} helperText={fe.title} sx={{ gridColumn: '1/-1' }} />
        <TextField label="Description" value={f.description} onChange={set('description')} multiline minRows={3} sx={{ gridColumn: '1/-1' }} />
        <TextField select label="Severity" value={f.severity} onChange={set('severity')}>{SEVERITIES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField>
        <TextField select label="Priority" value={f.priority} onChange={set('priority')}>{SEVERITIES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField>
        <TextField select label="Scenario (selects response playbook)" value={f.scenario} onChange={set('scenario')}>{SCENARIOS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField>
        <TextField label="Assigned investigator" value={f.assignedInvestigator} onChange={set('assignedInvestigator')} />
        <TextField label="Incident source" value={f.incidentSource} onChange={set('incidentSource')} />
        <TextField label="Affected system" value={f.affectedSystem} onChange={set('affectedSystem')} />
        <TextField label="Occurred (UTC)" type="datetime-local" value={f.occurredAt} onChange={set('occurredAt')} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Detected (UTC)" type="datetime-local" value={f.detectedAt} onChange={set('detectedAt')} slotProps={{ inputLabel: { shrink: true } }} />
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Cancel</Button><Button variant="contained" onClick={save} disabled={!f.title.trim()}>{initial?.id ? 'Save' : 'Create'}</Button></DialogActions>
    </Dialog>
  );
}
