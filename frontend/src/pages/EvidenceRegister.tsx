import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Link,
  Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Tooltip, Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { api, errMsg, fmt } from '../api';

interface EvidenceRow {
  id: number;
  caseId: number;
  caseNumber: string;
  originalName: string;
  sha256: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
  retentionUntil: string | null;
  legalHold: boolean;
  disposedAt: string | null;
}

/** Format bytes → human-readable string */
function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

/** Escape a value for CSV output */
function csvEsc(v: string | number | boolean | null | undefined): string {
  const s = String(v ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Build a CSV blob from the currently visible rows */
function buildCsv(rows: EvidenceRow[]): Blob {
  const header = ['ID', 'Case', 'File Name', 'SHA-256', 'File Size (bytes)', 'Uploaded By', 'Uploaded At', 'Retention Until', 'Legal Hold', 'Disposed At'];
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.caseNumber,
        r.originalName,
        r.sha256,
        r.fileSize,
        r.uploadedBy,
        r.uploadedAt ?? '',
        r.retentionUntil ?? '',
        r.legalHold,
        r.disposedAt ?? '',
      ]
        .map(csvEsc)
        .join(',')
    ),
  ];
  return new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
}

/** Trigger a browser file-save download */
function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function EvidenceRegister() {
  const [rows, setRows] = useState<EvidenceRow[]>([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.get('/api/evidence').then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  const n = q.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      !n ||
      [r.originalName, r.sha256, r.caseNumber, r.uploadedBy].some((v) =>
        String(v ?? '').toLowerCase().includes(n)
      )
  );

  /** Export: if search is active → export filtered rows client-side;
   *  otherwise fetch the authoritative CSV from the backend (no row cap). */
  async function handleExport() {
    setExporting(true);
    try {
      if (n) {
        // Client-side: export only what is currently visible
        triggerDownload(buildCsv(shown), 'evidence-register-filtered.csv');
      } else {
        // Full export via backend stream
        const resp = await api.get('/api/evidence/export.csv', { responseType: 'blob' });
        triggerDownload(new Blob([resp.data], { type: 'text/csv;charset=utf-8;' }), 'evidence-register.csv');
      }
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setExporting(false);
    }
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="h5" fontWeight={700} sx={{ flex: 1 }}>
          Evidence Register
        </Typography>
        <Tooltip title={n ? `Export ${shown.length} filtered row(s) to CSV` : 'Export all evidence to CSV'}>
          <span>
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadIcon />}
              onClick={handleExport}
              disabled={exporting || shown.length === 0}
            >
              {exporting ? 'Exporting…' : n ? `Export ${shown.length} row(s)` : 'Export CSV'}
            </Button>
          </span>
        </Tooltip>
      </Box>

      {err && <Alert severity="error">{err}</Alert>}

      <TextField
        size="small"
        label="Search file, SHA-256, case or uploader"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        sx={{ maxWidth: 460 }}
      />

      <Card>
        <CardContent sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Case</TableCell>
                <TableCell>File</TableCell>
                <TableCell>SHA-256</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Uploaded</TableCell>
                <TableCell>Retention until</TableCell>
                <TableCell>State</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shown.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>#{e.id}</TableCell>
                  <TableCell>
                    <Link component={RouterLink} to={`/investigations/${e.caseId}`}>
                      {e.caseNumber}
                    </Link>
                  </TableCell>
                  <TableCell>{e.originalName}</TableCell>
                  <TableCell
                    sx={{ fontFamily: 'monospace', fontSize: 12 }}
                    title={e.sha256}
                  >
                    {e.sha256.slice(0, 20)}…
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtBytes(e.fileSize)}</TableCell>
                  <TableCell>
                    {fmt(e.uploadedAt)}
                    <Typography variant="caption" display="block">
                      {e.uploadedBy}
                    </Typography>
                  </TableCell>
                  <TableCell>{e.retentionUntil ?? '-'}</TableCell>
                  <TableCell>
                    {e.disposedAt ? (
                      <Chip size="small" label="Disposed" />
                    ) : e.legalHold ? (
                      <Chip size="small" color="warning" label="Hold" />
                    ) : (
                      <Chip size="small" variant="outlined" label="Retained" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {shown.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8}>No evidence found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
