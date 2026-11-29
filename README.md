# CARE v4 - Cyber Attack Reconstruction Engine

DFIR platform: investigations, evidence with SHA-256 integrity and chain of custody, log-to-timeline
reconstruction, rule-based attack classification with risk score, MITRE ATT&CK mapping, indicators of
compromise, incident-response playbooks, approved stakeholder communications, evidence governance
(retention, legal hold, authorised disposal) and generated incident reports.

Stack: Java 21, Spring Boot 3.5, Spring Security + JWT, JPA/PostgreSQL 17, React 19 + TypeScript + Vite 7 + MUI 6.

## What is new in v4
Requirements alignment after re-reading the signed diaries: full incident report, post-incident review and report approval, richer communication records, structured playbooks, ransomware scenario. See `docs/REQUIREMENTS_TRACEABILITY.md` for every requirement and its status.

## What was new in v3
Evidence encrypted at rest (AES-256-GCM); request IDs and health checks; hardened containers and web headers; CI, CodeQL and
Dependabot; a UI error boundary; and a documentation set in `docs/` (architecture with diagrams, security and threat model, API
and permission matrix, test plan, user guide, operations runbook). See `CHANGELOG.md`.

## Quick start
    cp .env.example .env     # set every value; generate EVIDENCE_KEY with: openssl rand -base64 32
    make up                  # UI http://localhost:3000  API docs http://localhost:8080/swagger-ui.html (only with SWAGGER_ENABLED=true)
    make test                # backend tests + frontend build

## Run with Docker
    cp .env.example .env      # set DB_PASSWORD, JWT_SECRET (32+ chars), ADMIN_PASSWORD, EVIDENCE_KEY; SEED_DEMO=true for demo data
    docker compose --env-file .env up --build
    # UI http://localhost:3000   API docs http://localhost:8080/swagger-ui.html (only with SWAGGER_ENABLED=true)   login: admin / <ADMIN_PASSWORD>

## Run locally
    cd backend && mvn spring-boot:run          # needs PostgreSQL db/user "care" (or set DB_URL, DB_USER, DB_PASSWORD)
    cd frontend && npm install && npm run dev  # http://localhost:5173
    cd backend && mvn test                     # 17 unit tests + 4 integration tests (H2, no database needed)

## Demo (10 minutes)
1. Start with SEED_DEMO=true: a demo ransomware investigation is created from a sample log (or upload `samples/attack-sample.log` yourself).
2. Reconstruction tab: ACCOUNT_COMPROMISE, risk 85 High. Generate ATT&CK mappings, then Validate.
3. Indicators tab: 203.0.113.45 extracted. Evidence tab: Verify, then open Custody.
4. Incident response: apply the playbook, mark actions DONE, advance through each phase.
5. Communications: draft as one user, approve as GRC_MANAGER (an author cannot approve their own draft).
6. Report tab: download the Markdown report. Governance page: framework mapping.

## Roles
ADMIN: everything. INVESTIGATOR: creates, edits, advances, reviews and closes cases; collects and downloads evidence; validates ATT&CK mappings; drafts communications.
ANALYST: works inside cases (upload, verify and download evidence, response actions, ATT&CK candidates) but does not create, edit, advance or close them.
GRC_MANAGER: preservation holds, retention, disposal, approval of communications and reports, closing; no access to evidence file contents.
AUDITOR: read-only, including custody history and the audit log; no access to evidence file contents.

## Deliberate differences from the project documentation
- Roles are an enum on the user, not a Role table (simpler, no join, same permissions).
- Users sign in with a username, not an email address.
- The investigation summary is computed live rather than stored, so it cannot go stale.
- Evidence "deletion" is replaced by disposal after retention expiry and with no legal hold; the record and hash stay.
- Not used: React Query, React Hook Form, Toastify, MUI Data Grid. Plain MUI components cover the same needs with fewer dependencies.
- TypeScript is 6.0 as in the documentation (verified to exist and to accept the tsconfig); other versions are ones I know exist.

## Honest status and limits
- Partly verified, not fully: see docs/VERIFICATION.md. Run `mvn test` and `npm run build` first and fix what they report.
- Rule-based classification gives investigative leads, not proof; scores are not calibrated probabilities.
- ATT&CK mappings, playbooks and the governance table are starting content to validate against your policy; no compliance is claimed.
- Not security-assessed. Still to do before real use: HTTPS/TLS, Flyway migrations with ddl-auto=validate, key rotation for evidence
  encryption, shared-store rate limiting for multi-instance deployments, revocation on password change, an independent security test.
  See docs/SECURITY.md.
- Not included: the Duty 2 policy documents, and the planned Python/LLM assistant.
