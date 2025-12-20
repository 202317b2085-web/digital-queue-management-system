# Digital Queue Management System (DQMS)

Comprehensive, modular solution for managing customer queues, counters, and tokens across branches and services. This repository contains the frontend, backend, SQL scripts, Postman collections, operational documentation, and deployment guides used by DQMS.

## Project Overview

- Goal: Replace manual queue handling with a robust digital system that issues tokens, assigns counters, tracks served/no-shows, supports rebalancing, and provides rich admin reporting.
- Primary users:
  - Customers: obtain tokens and view status
  - Counter staff / Employees: serve, hold, transfer, and complete tokens
  - Admins: manage branches, counters, services, users, and view analytics
  - Integrations: external systems consuming DQMS APIs
- Core entities: Token, Counter, Branch, Service, Employee, Workflow (hold/complete/no-show/rebalance)

## Key Features (expanded)

- Token lifecycle: issue, queue, hold, transfer, complete, no-show reinsertion
- Counter operations: attend next, recall, skip, transfer or hold tokens
- Employee-held tokens: employees may hold tokens while assisting customers
- Rebalancing: automatic/manual rebalancing of queues across counters and branches
- Access control: role-based access for counters and admin interfaces
- Metrics & dashboards: real-time counters, wait-time analytics, throughput, and historical reports
- REST APIs: full API surface for tokens, counters, users, and reports (Postman collections included)
- Audit & history: rebalancing and token action histories persisted for compliance and debugging

## Architecture & Tech Stack (typical)

- Frontend: React (SPA) — folder: `digital-queue-management-frontend`
- Backend: (check `digital-queue-management-backend`) — may be Node.js/Express, Java Spring Boot, or other; consult backend README for exact stack
- Database: relational DB (Postgres / MySQL / Oracle); migrations provided via SQL scripts in repo root
- API testing: Postman collections included at repository root
- Deployment: containerized or VM-based deployments; see deployment docs for preferred approach

## Repo Layout (high-level)

- `digital-queue-management-frontend/` — React frontend app and UI components
- `digital-queue-management-backend/` — Backend API and services (check for its README)
- `scripts/` or root — SQL migration and maintenance scripts (examples in root)
- Postman collections — `DQMS_*.postman_collection.json` files at repository root
- Documentation — many `ADMIN_*`, `COUNTER_*`, and `DEPLOYMENT_*` markdown files at repo root

## API Overview (quick reference)

Note: import the included Postman collections for full requests and examples.

- Authentication: token-based (JWT) or session-based depending on backend implementation
- Common endpoints (examples)
  - `POST /api/tokens` — issue a token
  - `GET /api/tokens/:id` — get token status
  - `POST /api/counters/:id/next` — assign next token to counter
  - `POST /api/tokens/:id/hold` — put token on hold
  - `POST /api/tokens/:id/complete` — mark token completed
  - `GET /api/reports/wait-times` — analytics endpoint

Check the Postman collections for full endpoint paths, request bodies, and authentication flows.

## Data Model (conceptual)

- Token: id, number, service_id, branch_id, status, issued_at, served_at, assigned_counter_id
- Counter: id, code, branch_id, status, assigned_employee_id
- Employee: id, username, roles (counter, admin)
- RebalancingHistory: id, from_counter_id, to_counter_id, token_id, reason, timestamp

For exact schemas, review SQL scripts in repo root (eg. `create_rebalancing_history_table.sql`).

## Environment & Configuration

- Backend `.env` (examples):

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dqms
DB_USER=dqms_user
DB_PASS=secret
JWT_SECRET=replace-with-strong-secret
API_BASE_URL=http://localhost:8080
```

- Frontend env (example `.env.local`):

```
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_AUTH_STRATEGY=jwt
```

Adjust values to your environment and never commit secrets to source control.

## Run Locally (recommended quick-start)

1. Start a local DB (Postgres example) and apply SQL scripts from repo root.
2. Backend (example):

```bash
cd digital-queue-management-backend
# install dependencies (npm/yarn or mvn/gradle)
# configure .env
# run server
# npm install && npm run dev OR mvn spring-boot:run
```

3. Frontend:

```bash
cd digital-queue-management-frontend/digital-queue-management-frontend
npm install
npm run dev
```

4. Import Postman collections and test endpoints.

Optional: Docker-compose for local development (example snippet — adapt to real images/config):

```yaml
version: "3.8"
services:
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: dqms
      POSTGRES_USER: dqms_user
      POSTGRES_PASSWORD: secret
    ports:
      - 5432:5432
  backend:
    build: ./digital-queue-management-backend
    environment:
      DB_HOST: db
      DB_USER: dqms_user
      DB_PASS: secret
    depends_on:
      - db
  frontend:
    build: ./digital-queue-management-frontend/digital-queue-management-frontend
    environment:
      REACT_APP_API_URL: http://localhost:8080/api
    ports:
      - 3000:3000
```

## Token Workflows (common scenarios)

- Issue token: customer requests a token for a service — `status=new` — placed in service/branch queue
- Assign to counter: counter requests next token — backend picks next available token per queueing rules
- Hold: employee can hold token (reason stored) — token removed from active queue temporarily
- Transfer: tokens can be transferred between counters or employees
- Complete: mark token as served — trigger logging and metrics updates
- No-show reinsertion: if customer doesn’t appear, token may be reinserted or cancelled based on policy

## Admin Features & Operations

- Manage branches, services, counters, employees
- Set queueing policies and rebalancing thresholds
- Run report exports and historical analytics
- Access control: assign roles and permissions

## Logging, Monitoring & Alerts

- Logs: backend logs captured to files/centralized logging (see `backend_logs.txt` for sample)
- Monitoring: integrate with Prometheus/Grafana or AppInsights depending on infra
- Alerts: configure alerts on error rates, queue saturation, and DB issues

## Testing & CI

- Unit and integration tests live in each service folder. Run equivalent commands per stack (npm test, mvn test, etc.).
- API: use included Postman collections for smoke tests and sequence tests.

## Contributing

- Fork and create feature branches, open PRs against main branch
- Include tests for new backend logic and linting for frontend
- For DB changes, include forward and rollback SQL scripts and run plan

## Maintenance & Upgrades

- Schema migrations: apply SQL scripts in a transaction where possible and backup DB first
- Versioning: tag releases for coordinated frontend/backend deployment

## Useful Files & Docs (quick links)

- Deployment checklist: [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
- Admin dashboard docs: [ADMIN_DASHBOARD_COMPLETE_SUMMARY.md](ADMIN_DASHBOARD_COMPLETE_SUMMARY.md)
- Counter access docs: [COUNTER_ACCESS_CONTROL_IMPLEMENTATION.md](COUNTER_ACCESS_CONTROL_IMPLEMENTATION.md)
- SQL scripts: see files like `add_user_columns.sql`, `create_rebalancing_history_table.sql`
- Postman collections: `DQMS_*.postman_collection.json` files at repo root

## Contact & Support

- For internal projects, contact the system owner or on-call engineer listed in your org's handbook. For community contributions, open an issue and assign maintainers.

---

This README expands operational, developer, and architecture guidance. If you want, I can:

- add a `docker-compose.yml` tuned for this repo
- generate per-service READMEs for frontend/backends with exact commands
- commit and push these changes to a branch for review

Tell me which of the above you'd like next.
