# Security

This is a design-level threat model and control summary. CARE has **not** been independently security tested.

## Threat model (STRIDE)
| Threat | Example | Control in CARE | Residual risk |
|---|---|---|---|
| Spoofing | Stolen or guessed credentials | BCrypt (cost 12), 10+ char passwords, login throttle, JWT expiry 120 min with refresh, disabled users blocked immediately | No MFA; throttle is per instance and in memory |
| Tampering | Altering evidence on disk | SHA-256 verification, AES-GCM authentication tag, custody log | Someone with database and disk access could alter both; protect hosts and back up off-host |
| Repudiation | "I never downloaded that" | Custody entries and audit log record actor, action, time | Audit rows are not cryptographically chained |
| Information disclosure | Evidence read by the wrong role | RBAC on every endpoint, files outside web root, encryption at rest, no stack traces in errors | No case-level assignment checks: any authorised role can read any case |
| Denial of service | Login flooding, huge uploads | Login throttle, 50 MB upload cap | No global rate limiting or antivirus scanning of uploads |
| Elevation of privilege | Analyst performing governance actions | Method and path rules in `SecurityConfig`, integration tests for role enforcement | Needs periodic access review |

## Secure configuration checklist
- [ ] `JWT_SECRET` 32+ random characters, unique per environment
- [ ] `ADMIN_PASSWORD` strong and changed after first login
- [ ] `EVIDENCE_KEY` set, backed up separately from the evidence volume (losing it makes encrypted evidence unreadable)
- [ ] HTTPS terminated in front of the API and UI (reverse proxy or load balancer); update CSP `connect-src` in `frontend/nginx.conf`
- [ ] Database not exposed publicly; strong `DB_PASSWORD`
- [ ] `SEED_DEMO=false` outside demonstrations
- [ ] `SWAGGER_ENABLED=false` (the default): API documentation is not exposed without sign-in
- [ ] Backups of database and evidence volume tested by a restore

## Known limitations
- Uploaded files are stored and served back but never executed; they are not scanned for malware.
- Tokens remain valid after a password change until they expire.
- `ddl-auto=update` is used; move to reviewed Flyway migrations before production.
- Key rotation for evidence encryption is not implemented.
- Naive log timestamps are assumed to be UTC.

## Reporting a vulnerability
Report privately to the project owner or supervisor with steps to reproduce. Do not open a public issue for a security problem.
