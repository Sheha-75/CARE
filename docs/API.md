# API and permissions

Base path `/api`. Authenticate with `Authorization: Bearer <token>` from `POST /api/auth/login`. Interactive docs: `/swagger-ui.html` when `SWAGGER_ENABLED=true` (off by default). Errors return `{timestamp,status,error,message,requestId,fieldErrors?}`.

## Who can call what
| Access | Endpoints |
|---|---|
| Public | `POST /api/auth/login`, `GET /actuator/health`. Swagger UI only when `SWAGGER_ENABLED=true` |
| Any signed-in user | `GET /api/**` except audit, users and evidence download; `POST /api/auth/refresh`, `/change-password` |
| ADMIN | `POST /api/auth/register`, `/api/users/**`, every `DELETE` |
| ADMIN, AUDITOR | `GET /api/audit` |
| ADMIN, INVESTIGATOR | create and edit investigations, `advance`, `PUT .../review`, `POST /api/mappings/{id}/validate` |
| ADMIN, INVESTIGATOR, GRC_MANAGER | `POST .../close`, draft communications, `POST /api/communications/{id}/sent` |
| ADMIN, GRC_MANAGER | evidence `hold`, `release`, `retention`, `dispose`; communication `approve`, `reject`; `POST .../report/approve` |
| ADMIN, INVESTIGATOR, ANALYST | download, upload and verify evidence; response actions and playbook; generate ATT&CK candidates |

Analysts work inside cases but do not create, edit, advance or close them. Auditors and GRC managers see evidence records and custody history but cannot download evidence files.

## Main resources
| Method and path | Purpose |
|---|---|
| `GET/POST /investigations`, `GET/PUT/DELETE /investigations/{id}` | Cases; list supports `q`, `severity`, `status` |
| `POST /investigations/{id}/advance`, `/close` | Phase workflow. Closing needs: closure phase done, no draft communications, root cause and conclusion recorded, recovery COMPLETED, report approved |
| `PUT /investigations/{id}/review`, `POST /investigations/{id}/report/approve` | Post-incident review; report sign-off (resets if the review changes) |
| `POST /investigations/{id}/evidence` (multipart) | Upload; `allowDuplicate=true` to store identical content again |
| `POST /evidence/{id}/verify`, `GET /evidence/{id}/custody`, `/download` | Integrity, history, retrieval |
| `GET /investigations/{id}/timeline`, `/iocs`, `/report` | Events, indicators, Markdown report |
| `GET /reconstruction/case/{id}`, `GET /summary/case/{id}` | Analysis and summary |
| `POST /investigations/{id}/mappings/generate`, `GET .../mappings` | Candidate ATT&CK mappings |
| `POST /investigations/{id}/actions/apply-playbook`, `PUT /actions/{id}` | Response checklist |
| `GET /playbooks`, `/playbooks/escalation`, `/mitre`, `/governance/controls` | Reference data |
| `GET /dashboard`, `GET /evidence` | Overview and evidence register |

A manual request collection is in `api-tests.http`.
