# Operations

## Configuration
| Variable | Purpose |
|---|---|
| `DB_PASSWORD` | PostgreSQL password (compose) |
| `JWT_SECRET` | Signs tokens; 32+ characters |
| `ADMIN_PASSWORD` | Initial admin account password |
| `EVIDENCE_KEY` | Base64 32-byte AES key for evidence at rest |
| `SEED_DEMO` | `true` creates a demo investigation if the database is empty |
| `CORS_ORIGINS` | Allowed browser origins |

## Start, stop, logs
`make up`, `make down`, `make logs` (or the equivalent `docker compose` commands). Health: `GET :8080/actuator/health`. Every response carries `X-Request-Id`; the same id appears in log lines and error bodies.

## Backup and restore
1. Database: `docker compose exec db pg_dump -U care care > care.sql`
2. Evidence: back up the `evidence` volume.
3. Store `EVIDENCE_KEY` separately from both. Without it, encrypted evidence cannot be read.
4. Test: restore into a clean environment, open a case and run Verify on its evidence. Do this monthly.

## Upgrades
Back up first, then pull the new version and `make up`. The schema is currently managed by Hibernate `update`; review changes before upgrading a production system, and plan the move to Flyway.

## Troubleshooting
| Symptom | Check |
|---|---|
| Backend exits at start | `JWT_SECRET` shorter than 32 bytes, `EVIDENCE_KEY` not 32 bytes base64, database unreachable |
| Verify says "decryption failed" | Wrong `EVIDENCE_KEY` or the file was altered |
| 429 on login | Throttle active; wait 15 minutes |
| Browser blocked request to API | `CORS_ORIGINS` and the CSP `connect-src` in `frontend/nginx.conf` must match your URLs |
