# Architecture

## System context
```mermaid
flowchart LR
  U[Investigator / Analyst / GRC / Auditor / Admin] -->|HTTPS in production| FE[React SPA<br/>nginx]
  FE -->|REST + JWT| BE[Spring Boot API]
  BE -->|JPA| DB[(PostgreSQL)]
  BE -->|AES-256-GCM| FS[(Evidence volume)]
```
The Python/LLM assistant described in the project documentation is a planned extension and is not part of this build.

## Backend layers
`web` (controllers, request validation) -> `service` (business rules, transactions, audit) -> `repo` (Spring Data JPA) -> PostgreSQL.
`analysis` holds pure, framework-free logic (log parser, attack analyzer, ATT&CK catalogue, playbooks, IOC extractor, controls) so it can be unit tested without Spring.
`security` holds JWT issue/verify, the request filter and the login throttle. `config` holds error handling, request IDs and seeders.

## Data model
```mermaid
erDiagram
  INVESTIGATION_CASE ||--o{ EVIDENCE : holds
  EVIDENCE ||--o{ CHAIN_OF_CUSTODY : records
  INVESTIGATION_CASE ||--o{ TIMELINE_EVENT : has
  INVESTIGATION_CASE ||--o{ RESPONSE_ACTION : tracks
  INVESTIGATION_CASE ||--o{ ATTACK_MAPPING : maps
  INVESTIGATION_CASE ||--o{ INCIDENT_COMMUNICATION : logs
  INVESTIGATION_CASE ||--o{ INDICATOR_OF_COMPROMISE : lists
  APP_USER ||--o{ AUDIT_LOG : performs
```
Relationships are logical: child tables store `case_id` / `evidence_id` as plain columns and the service layer checks them. This avoids lazy-loading problems but means the database does not enforce foreign keys. Adding real foreign keys through Flyway migrations is a listed hardening step.

## Evidence lifecycle
```mermaid
sequenceDiagram
  participant I as Investigator
  participant API
  participant FS as Evidence volume
  participant DB
  I->>API: upload file
  API->>API: SHA-256 of plaintext, duplicate check
  API->>FS: write AES-256-GCM encrypted file
  API->>DB: evidence row + custody UPLOADED + timeline event
  API->>API: parse log lines to timeline events and IOCs
  I->>API: verify
  API->>FS: read + decrypt
  API->>API: recompute SHA-256 and compare
  API->>DB: custody VERIFIED or INTEGRITY_FAILURE
```

## Incident lifecycle
```mermaid
stateDiagram-v2
  [*] --> DETECTION
  DETECTION --> TRIAGE
  TRIAGE --> CONTAINMENT
  CONTAINMENT --> ERADICATION
  ERADICATION --> RECOVERY
  RECOVERY --> POST_INCIDENT_REVIEW
  POST_INCIDENT_REVIEW --> CLOSURE
  CLOSURE --> [*]: close (no draft communications)
```
A phase can advance only when it has at least one completed action and no unfinished ones.

## Key design decisions
| Decision | Reason |
|---|---|
| Event time, not processing time, orders the timeline | Processing time does not describe when something happened |
| Hash computed on plaintext, file stored encrypted | Integrity checks stay meaningful and independent of the storage format |
| Rule-based classification | Deterministic and explainable; results are leads for an investigator, not verdicts |
| Role and enabled flag read from the database on each request | Disabling a user or changing a role takes effect immediately |
| No evidence deletion, only governed disposal | Forensic records need a defensible lifecycle |
| Author cannot approve own communication | Separation of duties |
