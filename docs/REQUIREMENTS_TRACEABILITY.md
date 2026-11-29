# Requirements traceability

How each requirement was derived and where it is met. **Sources of truth:** the supervisor-signed internship diaries (Form I-3A, Months 1 to 4), the CARE project documentation, and the Duty 2 description supplied as a screenshot. Status words: **Done**, **Partial**, **Different by design**, **Not done**.
Status describes the code as written; see `VERIFICATION.md` for what has actually been compiled or run.

## A. Core platform (diaries, Months 1 to 3)
| Requirement (source) | Status | Where / note |
|---|---|---|
| Spring Boot, React, PostgreSQL, Spring Security, JWT, Java 21 (M1 wk1) | Done | `pom.xml`, `frontend/package.json` |
| Layered backend: controller, service, repository, entity, DTO, configuration, security (M1) | Partial | All layers except a DTO/mapper layer; request payloads are records, responses return entities (child tables use plain id columns, so no lazy-loading problems) |
| User and role entities, role enum, BCrypt, registration, seeded roles (M1 wk2) | Different by design | Role is an enum on the user; registration is admin-only; initial admin is seeded |
| JWT service and filter, stateless sessions, protected APIs, login (M1 wk2) | Done | `security/` |
| Dashboard statistics (M1) | Done | `GET /api/dashboard`, Command Center page |
| Investigation entity, status and severity enums, CRUD, search by title, severity, status (M1) | Done | `InvestigationService`; delete refused when evidence exists |
| Priority, assigned investigator, incident source, affected system, occurrence and detection dates (M1 wk3) | Done | `InvestigationCase`; detection cannot precede occurrence |
| Automatic case numbers, Jakarta validation, centralised exception handling (M1 wk4) | Done | `CARE-YYYY-nnnnnn`, `GlobalExceptionHandler` |
| Evidence metadata: names, type, size, SHA-256, storage path, timestamp, uploader, case (M1 wk5) | Partial | All fields except an explicit storage path column (path derived from case id and stored name) |
| SHA-256 verification, duplicate detection (M2 wk5) | Done | Duplicate content refused unless explicitly allowed |
| Chain of custody for upload, verification, download, deletion with performer and time (M2 wk6) | Different by design | `DELETED` is replaced by governed `DISPOSED`; evidence cannot be freely deleted |
| Custody history retrieval, DTO responses (M2) | Partial | History available; no DTO layer (see above) |
| Evidence actions become timeline events (M2) | Done | `EvidenceService.custody` |
| Log processing: failed login, success, malware; original timestamps; chronological order (M2 wk7) | Done | `LogParser`, UTC normalisation; unit tested |
| `GET /api/reconstruction/case/{caseId}` (M2 wk7) | Done | |
| Attack classification, risk score, confidence (M2 wk8 to 9) | Done | `AttackAnalyzer`, scoring table from the documentation; unit tested |
| Investigation summary with case info, counts, recommendations (M3 wk10) | Done | `GET /api/summary/case/{id}` |
| React/TypeScript/Vite/MUI, Axios, router, JWT handling, protected routes (M3) | Done | |
| Command Center, investigation list, create and update, detail view, loading and error states (M3 wk11 to 12) | Done | |
| Frontend folders for auth, API, layouts, services, routing, themes (M1 wk3) | Partial | Flat modules (`auth.tsx`, `api.ts`, `theme.tsx`, `pages/`) instead of separate folders |

## B. Incident response and governance (diaries, Month 4)
| Requirement (source) | Status | Where / note |
|---|---|---|
| Seven-phase workflow: detection to closure (1 Oct) | Done | Phase gate in `InvestigationService.advance` |
| Response action: role, description, status, timestamp, investigation, evidence (2 Oct) | Done | `ResponseAction` |
| Link response activity to investigation and forensic records (5 Oct, 27 Oct) | Done | `caseId`, `evidenceId` (same-case check) |
| Scenario playbooks: phishing, credential compromise, social engineering, unauthorised data access (6 Oct) | Done | Plus ransomware (documented test case) and a general playbook |
| Per scenario: detection indicators, triage, containment objectives, evidence to preserve, recovery checks (19 to 20 Oct) | Done | Structured fields in `Playbooks`, shown on the ATT&CK & Playbooks page |
| Items needing validation before playbooks are approved procedures (23 Oct) | Partial | Every playbook carries a DRAFT status; there is no in-app approval workflow for playbooks (they live in code) |
| ATT&CK terminology and mapping linked to evidence, detection guidance, response (7 Oct, 21 Oct) | Done | `AttackMapping` has every field in the documentation; investigator validation |
| Evidence preservation: original file, SHA-256, access recording, custody (8 Oct) | Partial | Downloads and verifications are recorded; simply viewing evidence metadata is not |
| Retention periods, authorised access, preservation holds, controlled disposal (22 Oct) | Done | Default 3 years, adjustable per item; hold; disposal blocked by hold or unexpired retention |
| Incident report template: executive summary, classification, affected systems, timeline, evidence references, findings, response actions, recommendations (12 Oct) | Done | `ReportRenderer`, sections 1 to 12; unit tested |
| Report extras: forensic integrity, custody references, ATT&CK, risk, conclusions (13 Oct) | Done | Sections 5, 6, 10 |
| Report content traceable to case data (13 Oct) | Done | Generated from stored records only |
| Gaps: approval, accountability, recovery status, post-incident review (16 Oct) | Done | Post-incident review tab, recovery status, report approval, accountability table; closing requires them |
| Communication protocol: severity-based notification, responsibilities, approval, what to record (14 Oct) | Partial | Escalation matrix and per-message required approval, approval step, audience, rationale, channel, recipients and time are recorded; notifications are not sent automatically and responsibilities are text, not assignments |
| Donor and partner updates accurate, approved, need-to-know; decisions recorded (15 Oct) | Done | Rationale and need-to-know confirmation required for external audiences; approval by a different person |
| Auditability, access control, timestamps, traceability between decisions and evidence (27 Oct) | Done | Audit log, RBAC, optional evidence link on communications and actions |

## C. Project documentation
| Requirement | Status | Note |
|---|---|---|
| Five roles: administrator, investigator, analyst, GRC manager, auditor | Done | |
| Modules 1 to 11 | Done | Timeline, attack reconstruction and summary are case tabs, not separate pages |
| Frontend navigation incl. Evidence, ATT&CK, Reports, Settings, Users | Done | |
| Future entities: playbook, response action, ATT&CK mapping, communication, retention, audit log, indicator of compromise | Partial | All present except a playbook table (static in code) and a separate retention table (fields on evidence) |
| Security table: auth, BCrypt, RBAC, validation, TLS, least-privilege DB, protected evidence storage, hashing, audit, token expiry, upload validation, secrets, safe logging, encrypted backups | Partial | Done in code: all except TLS, DB privileges, backups (documented, deployment tasks) and upload validation (size limit only, no type or malware scan) |
| Standards: NIST CSF 2.0, SP 800-61r3, ISO 27001, 27037, MITRE, OWASP | Done as a mapping | Governance page; no compliance claimed |
| Test investigation (ransomware, high severity, critical priority, 15 Sep 2026) | Done | Demo seed (`SEED_DEMO=true`); case number follows the sequence rather than `000003` |
| AI service (FastAPI, LangChain, local LLM) | Not done | Documented as a planned extension |
| Frontend libraries: React Query, React Hook Form, Toastify, jwt-decode, MUI Data Grid | Different by design | Only jwt-decode used; plain MUI covers the rest |
| Pagination, large-data performance | Not done | List endpoints are unbounded; suitable for tens to low hundreds of cases |

## D. Duty 2 (screenshot)
| Requirement | Status | Where |
|---|---|---|
| Cyber Policy & Data Governance Framework: classification, access control, acceptable use, incident response, vendor data sharing | Done | Editable doc created in this conversation |
| Access Control Policy with role-based permissions for fellows, staff, external partners | Done | Editable doc |
| Zero-trust principles for identity verification and least privilege in a remote, multi-stakeholder environment | Done | Section 9 of the Access Control Policy; based on NIST SP 800-207, **not** on the unspecified internal AI governance research the duty mentions |
| Responsible AI Use Policy | Done | Editable doc |
| Staff Security Awareness Guide | Done | Editable doc |
All four are drafts with placeholders for organisation-specific decisions.

## E. Role responsibilities (documentation, section 3)
| Documented responsibility | Status | Enforced as |
|---|---|---|
| Administrator: users, access control, configuration | Done | ADMIN only for register, users, delete |
| Investigator: creates investigations, collects evidence, reviews incidents | Done | Create, edit, advance, review: ADMIN and INVESTIGATOR |
| Security analyst: examines logs, events, suspicious activity | Done | Upload, verify, download evidence; actions; ATT&CK candidates; cannot create, edit, advance or close |
| GRC manager: evidence governance, incident documentation, compliance records | Done | Holds, retention, disposal, approvals, closing; no evidence file download |
| Auditor: investigation records, evidence history, accountability | Done | Read-only incl. custody history and audit log; no evidence file download |
Checked by a scripted specification of 33 role and endpoint combinations (see `VERIFICATION.md`).

## Recheck log (v4.1)
Re-read all four diaries and the documentation against the code and ran scripted cross-checks. Fixed: evidence download scope, analyst case-lifecycle rights, closure by GRC manager, Swagger exposure. No issues found in: UI-to-API endpoint matching, UI field names, documentation file references.

## Open items worth deciding
1. Add a DTO/mapper layer if the supervisor expects it as part of the documented architecture.
2. Decide whether playbooks need an in-app approval workflow.
3. Add pagination before storing large volumes.
4. Replace the zero-trust basis with your own research.
