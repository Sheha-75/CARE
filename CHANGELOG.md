# Changelog

## 4.3.0
- Fixed: the browser could not sign in (CORS). The CORS settings were registered under a bean name Spring Security does not use, so no `Access-Control-Allow-Origin` header was sent; they are now wired in explicitly. Found by the first real browser test. An integration test now checks the preflight request.

## 4.2.0 (first real compile)
- Fixed a compile error reported by the first real Maven build: `ResponseService.draft` used a variable inside a lambda after reassigning it
- Verification gap closed: javac skips its flow-analysis phase (effectively-final, unreported exceptions, missing returns) when other errors exist, and the sandbox always had other errors from missing third-party jars. The check now forces that phase (`-XDshould-stop.ifError=FLOW`) and found no further errors of this class

## 4.1.0 (full recheck release)
A mechanical audit of the whole tree found and fixed:
- Evidence files could be downloaded by auditors and GRC managers; now ADMIN, INVESTIGATOR and ANALYST only (records and custody history stay visible)
- Analysts could create, edit, advance and close investigations; creation, editing and phase advance are now ADMIN and INVESTIGATOR, closing adds GRC_MANAGER (closure approval); UI buttons mirror this
- Swagger UI and API docs were public by default; now off unless `SWAGGER_ENABLED=true`
- Integration tests cover the tightened rules
Checks that found nothing wrong: all 36 UI API calls match a backend endpoint; every field name the UI reads exists in the backend model; every file path mentioned in docs exists.

## 4.0.0 (requirements alignment release)
Driven by re-reading the supervisor-signed diaries and the project documentation against the code (see `docs/REQUIREMENTS_TRACEABILITY.md`).
- Incident report now has all sections the diary lists: findings, recovery status, post-incident review, communications, accountability and approval
- Post-incident review (root cause, conclusion, lessons learned, recovery status) and report approval; approval resets if the review changes; closing requires them
- Communications record rationale, need-to-know confirmation, required approval (from the escalation matrix), optional evidence link, channel, recipients and send time
- Playbooks gained detection indicators, triage considerations, containment objectives, evidence to preserve and recovery checks, a DRAFT validation status, and a ransomware scenario; the demo case uses it
- 3 report renderer tests and 1 integration test added (17 unit tests executed and passing)

## 3.1.0 (verification release)
- Fixed a compile error found by compiling the code: `Escalation.notify` is an illegal record component name (renamed `notifyParties`; frontend updated)
- Login throttle no longer grows memory for random usernames (entries only from failures, expired entries purged); added tests
- Evidence JSON no longer exposes the internal stored file name
- Stricter typing in the toast helper and two pages; TypeScript bumped to 6.0
- New `docs/VERIFICATION.md` states exactly what was and was not verified
- 14 unit tests now executed and passing (see VERIFICATION.md for scope)

## 3.0.0
- Evidence encrypted at rest (AES-256-GCM); hash still computed on plaintext
- Request IDs in logs, headers and error responses; Actuator health with container health checks
- Hardened containers (non-root, health checks, `.dockerignore`) and nginx security headers with CSP
- CI pipeline (build, tests, Docker, Trivy), CodeQL, Dependabot
- UI error boundary
- Documentation set: architecture, security, API, testing, user guide, operations

## 2.0.0
- Indicators of compromise, login throttling, instant revocation, token refresh, change password, communication reject, governance mapping, demo seed, new pages, React 19 stack, integration tests

## 1.0.0
- Initial rebuild: auth, investigations, evidence with SHA-256 and custody, timeline, attack reconstruction, ATT&CK, playbooks, communications, reports
