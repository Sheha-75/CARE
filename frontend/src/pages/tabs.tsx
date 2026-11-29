import { useCallback, useEffect, useState, ReactNode } from 'react';
import { Alert, Box, Button, Card, CardContent, Checkbox, Chip, Dialog, DialogContent, DialogTitle, FormControlLabel, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { api, downloadBlob, errMsg, fmt, PHASES, sevColor } from '../api';
import { useAuth } from '../auth';
import { useToast } from '../toast';

function Wrap({ children }: { children: ReactNode }) { return <Card><CardContent sx={{ overflowX: 'auto' }}>{children}</CardContent></Card>; }
function useLoad<T>(url: string, rev: number, initial: T) {
  const [data, setData] = useState<T>(initial); const [err, setErr] = useState('');
  const load = useCallback(() => { api.get(url).then((r) => { setData(r.data); setErr(''); }).catch((e) => setErr(errMsg(e))); }, [url]);
  useEffect(load, [load, rev]);
  return { data, err, load };
}
const size = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// ---------------------------------------------------------------- Evidence
export function EvidenceTab({ id, rev, closed, onChange }: { id: string; rev: number; closed: boolean; onChange: () => void }) {
  const { canWrite, canGovern } = useAuth(); const toast = useToast();
  const { data, err, load } = useLoad<any[]>(`/api/investigations/${id}/evidence`, rev, []);
  const [file, setFile] = useState<File | null>(null); const [desc, setDesc] = useState(''); const [src, setSrc] = useState(''); const [busy, setBusy] = useState(false);
  const [custody, setCustody] = useState<any[] | null>(null);

  const upload = async (allowDuplicate = false) => {
    if (!file) return;
    const fd = new FormData(); fd.append('file', file); fd.append('description', desc); fd.append('source', src); fd.append('allowDuplicate', String(allowDuplicate));
    setBusy(true);
    try {
      const { data: r } = await api.post(`/api/investigations/${id}/evidence`, fd);
      toast(`Uploaded. SHA-256 recorded; ${r.eventsExtracted} timeline event(s) extracted.`);
      setFile(null); setDesc(''); setSrc(''); onChange();
    } catch (e: any) {
      if (e?.response?.status === 409 && String(e.response.data.message).startsWith('Identical content')) {
        if (window.confirm(`${e.response.data.message}\n\nUpload anyway as a separate collection?`)) { setBusy(false); return upload(true); }
      } else toast(errMsg(e), 'error');
    } finally { setBusy(false); }
  };
  const call = async (fn: () => Promise<any>, ok: (r: any) => string) => {
    try { const r = await fn(); toast(ok(r), r?.data?.intact === false ? 'error' : 'success'); load(); onChange(); } catch (e) { toast(errMsg(e), 'error'); }
  };
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {err && <Alert severity="error">{err}</Alert>}
      {canWrite && !closed && (
        <Wrap>
          <Typography fontWeight={600} mb={1}>Add evidence</Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
            <Button variant="outlined" component="label">{file ? file.name : 'Choose file'}<input hidden type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></Button>
            <TextField size="small" label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} sx={{ flex: 1 }} />
            <TextField size="small" label="Collection source" value={src} onChange={(e) => setSrc(e.target.value)} sx={{ flex: 1 }} />
            <Button variant="contained" disabled={!file || busy} onClick={() => upload(false)}>{busy ? 'Uploading…' : 'Upload'}</Button>
          </Stack>
          <Typography variant="caption" color="text.secondary">Text logs (.log/.txt/.csv) are parsed into timeline events using the timestamps inside the log. Files are stored outside the web root and never executed.</Typography>
        </Wrap>
      )}
      <Wrap>
        <Table size="small">
          <TableHead><TableRow><TableCell>ID</TableCell><TableCell>File</TableCell><TableCell>SHA-256</TableCell><TableCell>Size</TableCell><TableCell>Uploaded</TableCell><TableCell>Retention</TableCell><TableCell>State</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {data.map((e) => (
              <TableRow key={e.id}>
                <TableCell>#{e.id}</TableCell>
                <TableCell>{e.originalName}<Typography variant="caption" display="block" color="text.secondary">{e.description}</Typography></TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }} title={e.sha256}>{e.sha256.slice(0, 16)}…</TableCell>
                <TableCell>{size(e.fileSize)}</TableCell><TableCell>{fmt(e.uploadedAt)}<Typography variant="caption" display="block">{e.uploadedBy}</Typography></TableCell>
                <TableCell>{e.retentionUntil ?? '-'}</TableCell>
                <TableCell>{e.disposedAt ? <Chip size="small" label="Disposed" /> : e.legalHold ? <Chip size="small" color="warning" label="Hold" /> : <Chip size="small" variant="outlined" label="Retained" />}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={0.5} justifyContent="flex-end" flexWrap="wrap" useFlexGap>
                    <Button size="small" onClick={async () => setCustody((await api.get(`/api/evidence/${e.id}/custody`)).data)}>Custody</Button>
                    {!e.disposedAt && <>
                      {canWrite && <Button size="small" onClick={() => call(() => api.post(`/api/evidence/${e.id}/verify`), (r) => r.data.message)}>Verify</Button>}
                      {canWrite && <Button size="small" onClick={() => downloadBlob(`/api/evidence/${e.id}/download`, e.originalName).then(load).catch((x) => toast(errMsg(x), 'error'))}>Download</Button>}
                      {canGovern && <Button size="small" onClick={() => call(() => api.post(`/api/evidence/${e.id}/${e.legalHold ? 'release' : 'hold'}`), () => (e.legalHold ? 'Hold released' : 'Hold placed'))}>{e.legalHold ? 'Release hold' : 'Hold'}</Button>}
                      {canGovern && <Button size="small" color="error" onClick={() => window.confirm('Dispose of this evidence file? Only allowed after retention expiry. The record and hash are kept.') && call(() => api.post(`/api/evidence/${e.id}/dispose`), () => 'Evidence disposed')}>Dispose</Button>}
                    </>}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && <TableRow><TableCell colSpan={8}>No evidence yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Wrap>
      <Dialog open={!!custody} onClose={() => setCustody(null)} fullWidth maxWidth="md">
        <DialogTitle>Chain of custody</DialogTitle>
        <DialogContent>
          <Table size="small"><TableHead><TableRow><TableCell>Time</TableCell><TableCell>Action</TableCell><TableCell>By</TableCell><TableCell>Details</TableCell></TableRow></TableHead>
            <TableBody>{(custody ?? []).map((k) => <TableRow key={k.id}><TableCell>{fmt(k.performedAt)}</TableCell><TableCell>{k.action}</TableCell><TableCell>{k.performedBy}</TableCell><TableCell>{k.details}</TableCell></TableRow>)}</TableBody></Table>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

// ---------------------------------------------------------------- Timeline
export function TimelineTab({ id, rev }: { id: string; rev: number }) {
  const { data, err } = useLoad<any[]>(`/api/investigations/${id}/timeline`, rev, []);
  return (
    <Wrap>
      {err && <Alert severity="error">{err}</Alert>}
      <Typography variant="caption" color="text.secondary">Ordered by the event time found in the evidence (UTC), not by upload time.</Typography>
      <Table size="small">
        <TableHead><TableRow><TableCell>Event time (UTC)</TableCell><TableCell>Type</TableCell><TableCell>Description</TableCell><TableCell>Evidence</TableCell></TableRow></TableHead>
        <TableBody>
          {data.map((e) => <TableRow key={e.id}><TableCell>{fmt(e.eventTime)}</TableCell><TableCell><Chip size="small" label={e.type} variant="outlined" /></TableCell><TableCell>{e.description}</TableCell><TableCell>{e.evidenceId ? `#${e.evidenceId}` : '-'}</TableCell></TableRow>)}
          {data.length === 0 && <TableRow><TableCell colSpan={4}>No events yet. Upload log evidence.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </Wrap>
  );
}

// ---------------------------------------------------------------- Reconstruction & ATT&CK
export function ReconTab({ id, rev, onChange }: { id: string; rev: number; onChange: () => void }) {
  const { canWrite } = useAuth(); const toast = useToast();
  const role = useAuth().user?.role ?? '';
  const sum = useLoad<any>(`/api/summary/case/${id}`, rev, null);
  const rec = useLoad<any>(`/api/reconstruction/case/${id}`, rev, null);
  const map = useLoad<any[]>(`/api/investigations/${id}/mappings`, rev, []);
  const gen = async () => { try { await api.post(`/api/investigations/${id}/mappings/generate`); toast('Candidate ATT&CK mappings generated'); map.load(); onChange(); } catch (e) { toast(errMsg(e), 'error'); } };
  const validate = async (m: any) => { try { await api.post(`/api/mappings/${m.id}/validate`); toast('Mapping validated'); map.load(); } catch (e) { toast(errMsg(e), 'error'); } };
  const s = sum.data; const a = rec.data?.analysis;
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {(sum.err || rec.err) && <Alert severity="error">{sum.err || rec.err}</Alert>}
      {s && (
        <Wrap>
          <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap alignItems="center">
            <Box><Typography variant="caption">Classification</Typography><Typography variant="h6">{s.attackType.replace(/_/g, ' ')}</Typography></Box>
            <Box><Typography variant="caption">Risk score</Typography><Typography variant="h4" fontWeight={800}>{s.riskScore}</Typography></Box>
            <Chip label={s.riskLevel} color={sevColor(s.riskLevel)} />
            <Box><Typography variant="caption">Confidence</Typography><Typography variant="h6">{s.confidence}</Typography></Box>
            <Box><Typography variant="caption">Evidence / events</Typography><Typography variant="h6">{s.evidenceCount} / {s.timelineEventCount}</Typography></Box>
          </Stack>
          <Alert severity="info" sx={{ mt: 2 }}>{s.summary}</Alert>
          <Typography fontWeight={600} mt={2}>Recommendations</Typography>
          <ul style={{ marginTop: 4 }}>{s.recommendations.map((r: string, i: number) => <li key={i}><Typography variant="body2">{r}</Typography></li>)}</ul>
        </Wrap>
      )}
      {a && a.findings.length > 0 && (
        <Wrap>
          <Typography fontWeight={600} mb={1}>Findings (rule-based, explainable)</Typography>
          <Table size="small"><TableHead><TableRow><TableCell>Pattern</TableCell><TableCell>Score</TableCell><TableCell>Confidence</TableCell><TableCell>Technique</TableCell><TableCell>Why</TableCell></TableRow></TableHead>
            <TableBody>{a.findings.map((f: any) => <TableRow key={f.pattern}><TableCell>{f.pattern}</TableCell><TableCell>{f.score}</TableCell><TableCell>{f.confidence}</TableCell><TableCell>{f.technique.id} {f.technique.name}</TableCell><TableCell>{f.rationale}</TableCell></TableRow>)}</TableBody></Table>
        </Wrap>
      )}
      <Wrap>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Typography fontWeight={600} sx={{ flexGrow: 1 }}>MITRE ATT&CK mapping (candidates need investigator validation)</Typography>
          {canWrite && <Button variant="outlined" onClick={gen}>Generate from findings</Button>}
        </Box>
        <Table size="small"><TableHead><TableRow><TableCell>Technique</TableCell><TableCell>Tactic</TableCell><TableCell>Observed</TableCell><TableCell>Detection guidance</TableCell><TableCell>Response</TableCell><TableCell>Validated</TableCell></TableRow></TableHead>
          <TableBody>
            {map.data.map((m) => (
              <TableRow key={m.id}><TableCell>{m.techniqueId} {m.techniqueName}</TableCell><TableCell>{m.tactic}</TableCell><TableCell>{m.observedBehaviour}<Typography variant="caption" display="block">Evidence: {m.supportingEvidenceIds || '-'}</Typography></TableCell>
                <TableCell>{m.detectionGuidance}</TableCell><TableCell>{m.responseRecommendation}</TableCell>
                <TableCell>{m.validated ? <Chip size="small" color="success" label={`By ${m.validatedBy}`} /> : ['ADMIN', 'INVESTIGATOR'].includes(role) ? <Button size="small" onClick={() => validate(m)}>Validate</Button> : 'Pending'}</TableCell></TableRow>
            ))}
            {map.data.length === 0 && <TableRow><TableCell colSpan={6}>No mappings yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Wrap>
    </Box>
  );
}

// ---------------------------------------------------------------- Incident response
export function ResponseTab({ id, rev, closed, onChange }: { id: string; rev: number; closed: boolean; onChange: () => void }) {
  const { canWrite } = useAuth(); const toast = useToast();
  const { data, err, load } = useLoad<any[]>(`/api/investigations/${id}/actions`, rev, []);
  const [f, setF] = useState({ phase: 'DETECTION', description: '', responsibleRole: 'INVESTIGATOR' });
  const run = async (fn: () => Promise<any>, ok: string) => { try { await fn(); toast(ok); load(); onChange(); } catch (e) { toast(errMsg(e), 'error'); } };
  const setStatus = (a: any, status: string) => {
    const notes = status === 'DONE' ? window.prompt('Completion notes (optional)', a.completionNotes ?? '') : a.completionNotes;
    if (notes === null) return;
    run(() => api.put(`/api/actions/${a.id}`, { status, completionNotes: notes || null }), `Action ${status}`);
  };
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {err && <Alert severity="error">{err}</Alert>}
      {canWrite && !closed && data.length === 0 && (
        <Alert severity="info" action={<Button color="inherit" onClick={() => run(() => api.post(`/api/investigations/${id}/actions/apply-playbook`), 'Playbook applied')}>Apply playbook</Button>}>
          Create the response checklist from the playbook for this investigation's scenario.
        </Alert>
      )}
      <Wrap>
        <Table size="small">
          <TableHead><TableRow><TableCell>Phase</TableCell><TableCell>Action</TableCell><TableCell>Role</TableCell><TableCell>Status</TableCell><TableCell>By / notes</TableCell></TableRow></TableHead>
          <TableBody>
            {[...data].sort((x, y) => PHASES.indexOf(x.phase) - PHASES.indexOf(y.phase) || x.id - y.id).map((a) => (
              <TableRow key={a.id}>
                <TableCell>{a.phase.replace(/_/g, ' ')}</TableCell><TableCell>{a.description}</TableCell><TableCell>{a.responsibleRole}</TableCell>
                <TableCell>{canWrite && !closed
                  ? <TextField select size="small" value={a.status} onChange={(e) => setStatus(a, e.target.value)}>{['PLANNED', 'IN_PROGRESS', 'DONE'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField>
                  : a.status}</TableCell>
                <TableCell>{a.performedBy ?? '-'}<Typography variant="caption" display="block">{a.completionNotes}</Typography></TableCell>
              </TableRow>
            ))}
            {data.length === 0 && <TableRow><TableCell colSpan={5}>No response actions yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Wrap>
      {canWrite && !closed && (
        <Wrap>
          <Typography fontWeight={600} mb={1}>Add custom action</Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField size="small" select label="Phase" value={f.phase} onChange={(e) => setF({ ...f, phase: e.target.value })} sx={{ minWidth: 220 }}>{PHASES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}</TextField>
            <TextField size="small" label="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} sx={{ flex: 1 }} />
            <TextField size="small" select label="Responsible role" value={f.responsibleRole} onChange={(e) => setF({ ...f, responsibleRole: e.target.value })} sx={{ minWidth: 180 }}>{['ADMIN', 'INVESTIGATOR', 'ANALYST', 'GRC_MANAGER'].map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}</TextField>
            <Button variant="contained" disabled={!f.description.trim()} onClick={() => run(() => api.post(`/api/investigations/${id}/actions`, f).then(() => setF({ ...f, description: '' })), 'Action added')}>Add</Button>
          </Stack>
        </Wrap>
      )}
    </Box>
  );
}

// ---------------------------------------------------------------- Communications
export function CommsTab({ id, rev, closed, onChange }: { id: string; rev: number; closed: boolean; onChange: () => void }) {
  const { user, canGovern } = useAuth(); const toast = useToast();
  const role = user?.role ?? '';
  const canSend = ['ADMIN', 'INVESTIGATOR', 'GRC_MANAGER'].includes(role);
  const { data, err, load } = useLoad<any[]>(`/api/investigations/${id}/communications`, rev, []);
  const esc = useLoad<any[]>('/api/playbooks/escalation', 0, []);
  const [f, setF] = useState({ audience: 'INTERNAL', message: '', rationale: '', needToKnowConfirmed: false });
  const external = f.audience !== 'INTERNAL';
  const run = async (fn: () => Promise<any>, ok: string) => { try { await fn(); toast(ok); load(); onChange(); } catch (e) { toast(errMsg(e), 'error'); } };
  const markSent = (m: any) => {
    const channel = window.prompt('Channel used (for example email, phone call, meeting)'); if (!channel) return;
    const recipients = window.prompt('Recipients (names or roles)'); if (!recipients) return;
    run(() => api.post(`/api/communications/${m.id}/sent`, { channel, recipients }), 'Recorded as sent');
  };
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {err && <Alert severity="error">{err}</Alert>}
      <Wrap>
        <Typography fontWeight={600} mb={1}>Escalation protocol</Typography>
        <Table size="small"><TableHead><TableRow><TableCell>Severity</TableCell><TableCell>Notify</TableCell><TableCell>Approval</TableCell><TableCell>Target</TableCell></TableRow></TableHead>
          <TableBody>{esc.data.map((e) => <TableRow key={e.severity}><TableCell>{e.severity}</TableCell><TableCell>{e.notifyParties}</TableCell><TableCell>{e.approval}</TableCell><TableCell>{e.target}</TableCell></TableRow>)}</TableBody></Table>
      </Wrap>
      <Wrap>
        <Typography fontWeight={600} mb={1}>Communication log</Typography>
        <Typography variant="caption" color="text.secondary">Share accurate, approved, need-to-know updates only. External messages need a recorded rationale and a need-to-know confirmation. An author cannot approve their own message, and an investigation cannot close while drafts are pending.</Typography>
        <Table size="small">
          <TableHead><TableRow><TableCell>Audience</TableCell><TableCell>Message</TableCell><TableCell>Rationale</TableCell><TableCell>Required approval</TableCell><TableCell>Author</TableCell><TableCell>Approval</TableCell><TableCell>Delivery</TableCell></TableRow></TableHead>
          <TableBody>
            {data.map((m) => (
              <TableRow key={m.id}>
                <TableCell>{m.audience}</TableCell><TableCell>{m.message}</TableCell><TableCell>{m.rationale ?? '-'}</TableCell>
                <TableCell>{m.approvalRequirement ?? '-'}</TableCell><TableCell>{m.createdBy}</TableCell>
                <TableCell>{m.approval === 'APPROVED' ? <Chip size="small" color="success" label={`Approved by ${m.approvedBy}`} />
                  : m.approval === 'REJECTED' ? <Chip size="small" color="error" label={`Rejected by ${m.approvedBy}`} />
                  : canGovern ? <Stack direction="row" spacing={0.5}>
                      {m.createdBy !== user?.username && <Button size="small" onClick={() => run(() => api.post(`/api/communications/${m.id}/approve`), 'Approved')}>Approve</Button>}
                      <Button size="small" color="error" onClick={() => run(() => api.post(`/api/communications/${m.id}/reject`), 'Rejected')}>Reject</Button>
                    </Stack> : <Chip size="small" label="Draft" />}</TableCell>
                <TableCell>{m.sentAt ? `${fmt(m.sentAt)} via ${m.channel} to ${m.recipients}` : m.approval === 'APPROVED' && canSend ? <Button size="small" onClick={() => markSent(m)}>Record as sent</Button> : '-'}</TableCell>
              </TableRow>
            ))}
            {data.length === 0 && <TableRow><TableCell colSpan={7}>No communications recorded.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Wrap>
      {['ADMIN', 'INVESTIGATOR', 'GRC_MANAGER'].includes(role) && !closed && (
        <Wrap>
          <Typography fontWeight={600} mb={1}>Draft a communication</Typography>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField size="small" select label="Audience" value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })} sx={{ minWidth: 160 }}>{['INTERNAL', 'DONOR', 'PARTNER', 'REGULATOR'].map((a) => <MenuItem key={a} value={a}>{a}</MenuItem>)}</TextField>
              <TextField size="small" label="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} multiline sx={{ flex: 1 }} />
            </Stack>
            {external && <>
              <TextField size="small" label="Rationale: why does this audience need this information?" value={f.rationale} onChange={(e) => setF({ ...f, rationale: e.target.value })} required />
              <FormControlLabel control={<Checkbox checked={f.needToKnowConfirmed} onChange={(e) => setF({ ...f, needToKnowConfirmed: e.target.checked })} />}
                label="I confirm the message contains only need-to-know information and no unnecessary sensitive detail" />
            </>}
            <Box><Button variant="contained" disabled={!f.message.trim() || (external && (!f.rationale.trim() || !f.needToKnowConfirmed))}
              onClick={() => run(() => api.post(`/api/investigations/${id}/communications`, f).then(() => setF({ ...f, message: '', rationale: '', needToKnowConfirmed: false })), 'Draft saved')}>Save draft</Button></Box>
          </Stack>
        </Wrap>
      )}
    </Box>
  );
}

// ---------------------------------------------------------------- Post-incident review
export function ReviewTab({ c, onChange }: { c: any; onChange: () => void }) {
  const { user, canGovern } = useAuth(); const toast = useToast();
  const role = user?.role ?? '';
  const canEdit = ['ADMIN', 'INVESTIGATOR'].includes(role) && c.status !== 'CLOSED';
  const init = { rootCause: c.rootCause ?? '', conclusion: c.conclusion ?? '', lessonsLearned: c.lessonsLearned ?? '', recoveryStatus: c.recoveryStatus ?? 'NOT_STARTED' };
  const [f, setF] = useState(init);
  useEffect(() => { setF(init); }, [c.id, c.rootCause, c.conclusion, c.lessonsLearned, c.recoveryStatus]);
  const run = async (fn: () => Promise<any>, ok: string) => { try { await fn(); toast(ok); onChange(); } catch (e) { toast(errMsg(e), 'error'); } };
  const checks: [string, boolean][] = [
    ['Root cause recorded', !!c.rootCause?.trim()],
    ['Investigation conclusion recorded', !!c.conclusion?.trim()],
    ['Recovery status COMPLETED', c.recoveryStatus === 'COMPLETED'],
    ['Incident report approved', !!c.reportApprovedAt],
    ['Closure phase reached', c.phase === 'CLOSURE'],
  ];
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Wrap>
        <Typography fontWeight={600} mb={1}>Post-incident review</Typography>
        <Stack spacing={2}>
          <TextField label="Root cause" multiline minRows={2} value={f.rootCause} onChange={(e) => setF({ ...f, rootCause: e.target.value })} disabled={!canEdit} />
          <TextField label="Investigation conclusion" multiline minRows={2} value={f.conclusion} onChange={(e) => setF({ ...f, conclusion: e.target.value })} disabled={!canEdit} />
          <TextField label="Lessons learned and follow-up recommendations" multiline minRows={2} value={f.lessonsLearned} onChange={(e) => setF({ ...f, lessonsLearned: e.target.value })} disabled={!canEdit} />
          <TextField select label="Recovery status" value={f.recoveryStatus} onChange={(e) => setF({ ...f, recoveryStatus: e.target.value })} disabled={!canEdit} sx={{ maxWidth: 260 }}>
            {['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          {canEdit && <Box><Button variant="contained" onClick={() => run(() => api.put(`/api/investigations/${c.id}/review`, f), 'Review saved')}>Save review</Button></Box>}
          {!canEdit && c.status !== 'CLOSED' && <Typography variant="caption" color="text.secondary">Only investigators and administrators can edit the review.</Typography>}
        </Stack>
      </Wrap>
      <Wrap>
        <Typography fontWeight={600} mb={1}>Report approval and closure readiness</Typography>
        <Typography variant="body2" mb={1}>{c.reportApprovedAt ? `Report approved by ${c.reportApprovedBy} on ${fmt(c.reportApprovedAt)}. Changing the review content resets the approval.` : 'The incident report has not been approved.'}</Typography>
        {canGovern && c.status !== 'CLOSED' && <Button variant="outlined" sx={{ mb: 2 }} onClick={() => run(() => api.post(`/api/investigations/${c.id}/report/approve`), 'Report approved')}>Approve report</Button>}
        <Typography fontWeight={600} variant="body2">Prerequisites to close (all response actions in the closure phase and all communications must also be resolved)</Typography>
        {checks.map(([label, ok]) => <Chip key={label} sx={{ mr: 1, mt: 1 }} size="small" color={ok ? 'success' : 'default'} variant={ok ? 'filled' : 'outlined'} label={`${ok ? '✓' : '○'} ${label}`} />)}
      </Wrap>
    </Box>
  );
}

// ---------------------------------------------------------------- Report
export function ReportTab({ id, rev }: { id: string; rev: number }) {
  const [md, setMd] = useState(''); const [err, setErr] = useState('');
  useEffect(() => {
    api.get(`/api/investigations/${id}/report`, { responseType: 'text', transformResponse: (r) => r }).then((r) => setMd(r.data)).catch((e) => setErr(errMsg(e)));
  }, [id, rev]);
  return (
    <Wrap>
      {err && <Alert severity="error">{err}</Alert>}
      <Box sx={{ display: 'flex', mb: 1 }}>
        <Typography fontWeight={600} sx={{ flexGrow: 1 }}>Incident report (Markdown)</Typography>
        <Button variant="outlined" onClick={() => downloadBlob(`/api/investigations/${id}/report`, `incident-report-${id}.md`)}>Download .md</Button>
      </Box>
      <Box component="pre" sx={{ whiteSpace: 'pre-wrap', fontSize: 13, bgcolor: 'action.hover', p: 2, borderRadius: 2, maxHeight: 600, overflow: 'auto' }}>{md}</Box>
    </Wrap>
  );
}

// ---------------------------------------------------------------- Indicators of compromise
export function IocTab({ id, rev }: { id: string; rev: number }) {
  const { data, err } = useLoad<any[]>(`/api/investigations/${id}/iocs`, rev, []);
  return (
    <Wrap>
      {err && <Alert severity="error">{err}</Alert>}
      <Typography variant="caption" color="text.secondary">IPv4 addresses extracted from security-relevant log lines (loopback excluded). Indicators are leads: confirm ownership and context before blocking or attributing.</Typography>
      <Table size="small">
        <TableHead><TableRow><TableCell>Type</TableCell><TableCell>Value</TableCell><TableCell>First seen (UTC)</TableCell><TableCell>Context</TableCell><TableCell>Evidence</TableCell></TableRow></TableHead>
        <TableBody>
          {data.map((i) => <TableRow key={i.id}><TableCell>{i.type}</TableCell><TableCell sx={{ fontFamily: 'monospace' }}>{i.value}</TableCell><TableCell>{fmt(i.firstSeen)}</TableCell><TableCell>{i.context}</TableCell><TableCell>{i.evidenceId ? `#${i.evidenceId}` : '-'}</TableCell></TableRow>)}
          {data.length === 0 && <TableRow><TableCell colSpan={5}>No indicators extracted yet.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </Wrap>
  );
}
