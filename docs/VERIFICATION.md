# Verification status

An honest record of what has been checked and how. Environment: JDK 21 compiler and TypeScript 6.0.3 only; no Maven, npm registry or Docker.

## Executed and passing
- **17 unit tests** compiled from the real source and run on JDK 21: log parsing and UTC conversion, attack scoring rules, playbook structure, SHA-256 known vector, AES-256-GCM round trip and tamper detection, login throttle, and the incident report renderer (all required sections, draft versus approved, review content, communication record).
  Third-party annotations (Spring, JPA, Lombok, SLF4J) were replaced by minimal stubs and JUnit by a small shim, so this proves the logic, not the framework wiring.

## Checked statically
- **Whole backend (all 58 Java files) compiled without the Spring/JPA/Lombok jars.** Errors caused only by missing jars were filtered out; **no error remained that points at the project's own code** (service, repository, record and entity-accessor references are consistent). This pass found and led to fixing the illegal record component name `notify`.
- **Frontend type-checked in strict mode** with minimal React/MUI stubs: no syntax errors; remaining diagnostics are caused by the stubs (untyped MUI callbacks).
- **All YAML** (compose, CI workflows, Spring config) parses; the check caught and fixed a broken `docker-compose.yml`.

- **Cross-checks across the whole tree (scripted):**
  1. all 36 frontend API calls match a real backend endpoint (0 mismatches);
  2. the permission matrix computed from the actual security rules satisfies a 33-line specification of the documented role responsibilities (this found three real problems, now fixed: auditors and GRC managers could download evidence files, analysts could create and close cases, Swagger was public by default);
  3. every property name the UI reads exists in the backend model (no typos);
  4. every file path mentioned in the docs exists; the Makefile uses tabs.

- **Correction (v4.2):** earlier statements that the project compiled "without errors in its own code" were incomplete. javac does not run its flow-analysis phase when attribution errors exist, so errors such as "local variables referenced from a lambda must be effectively final" were invisible. The first real `mvn` build on a developer machine exposed one. The scan now forces the flow phase and reports none left, but errors that depend on real Spring, JPA or Jackson types (wrong method signatures on those APIs, generics) can still only be found by a real build.

## Not verified
- Spring startup and dependency injection, JPA mappings against PostgreSQL or H2, Spring Security rules and Jackson serialisation (covered only by `ApiFlowTest`, which has not been run).
- `mvn` dependency resolution and versions, `npm install` and `vite build` with the real MUI types.
- Docker image builds, the CI workflows on a real runner, and behaviour in a browser.
- Any security property beyond design review (no penetration test, no dependency audit).

## First commands to run on your machine
    cd backend && mvn -B verify          # runs all 21 tests including ApiFlowTest
    cd frontend && npm install && npm run build
    docker compose --env-file .env up --build
Send any failure output and it can be fixed quickly.
