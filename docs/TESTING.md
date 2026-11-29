# Testing

## Automated (run by `mvn verify` and in CI)
| Suite | Covers |
|---|---|
| `ReportRendererTest` (unit) | Every required report section, draft versus approved status, review and recovery content, communication record, Markdown escaping |
| `LoginRateLimiterTest` (unit) | Lockout after five failures, reset on success, keys independent |
| `AnalysisTest` (unit) | SHA-256 vector, log parsing and UTC conversion, scoring rules, playbook completeness |
| `EvidenceCryptoTest` (unit) | Encrypt/decrypt round trip, tamper detection, key validation |
| `ApiFlowTest` (integration, H2) | Login, 401 on bad credentials and missing token, case creation, encrypted upload, duplicate refusal, integrity verification, reconstruction result, IOC extraction, report, phase gate, role enforcement, review and report-approval reset, external communication rules |

Status: the 17 unit tests (`AnalysisTest`, `EvidenceCryptoTest`, `LoginRateLimiterTest`, `ReportRendererTest`) were executed and pass on JDK 21 against stubbed third-party annotations (see `VERIFICATION.md`). `ApiFlowTest` needs Spring and H2 and has **not** been run; run `mvn verify` before relying on it.

## Manual test cases
| ID | Steps | Expected |
|---|---|---|
| TC-01 | Sign in with a wrong password six times | First five give 401, the sixth gives 429 |
| TC-02 | Upload `samples/attack-sample.log` | Events extracted, SHA-256 shown, custody `UPLOADED` |
| TC-03 | Upload the same file again | 409 with prompt; accepted only when confirmed |
| TC-04 | Edit a stored evidence file on disk, then Verify | `INTEGRITY FAILURE` and custody entry |
| TC-05 | Disable a user while they are signed in | Their next request fails with 401 |
| TC-06 | AUDITOR tries to create a case | 403 |
| TC-07 | Author tries to approve own communication | Refused |
| TC-08 | Advance a phase with an unfinished action | Refused with a clear message |
| TC-09 | Close a case with a draft communication | Refused |
| TC-10 | Dispose evidence before retention expiry, then with a hold | Refused both times |
| TC-11 | Stop the backend and open a case page | Readable error, no blank page |
| TC-12 | Draft a donor communication without a rationale | Refused |
| TC-13 | Approve the report, then edit the root cause | Approval is reset |
| TC-14 | Close an investigation without recovery COMPLETED or without an approved report | Refused with a clear message |
| TC-15 | Record an unapproved communication as sent | Refused |
| TC-16 | Auditor or GRC manager downloads an evidence file | 403 (custody history is still visible) |
| TC-17 | Analyst creates, edits, advances or closes an investigation | 403 |

## Continuous testing plan (from next month)
- **Every pull request:** CI builds, unit and integration tests, container builds, Trivy scan.
- **Weekly:** CodeQL scan and Dependabot updates; review and merge or defer.
- **Monthly:** restore a backup into a clean environment and verify evidence hashes; access review of user roles; review the audit log for anomalies.
- **Before each release:** run TC-01 to TC-11; run an OWASP ZAP baseline scan against a staging copy (planned, not yet set up).
- **Monitoring:** poll `/actuator/health`, alert on failed health checks, repeated 401/429 bursts and `INTEGRITY FAILURE` custody entries.
