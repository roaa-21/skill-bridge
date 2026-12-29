# Skill Bridge — Backend (development)

Express + Node.js API for the Skill Bridge training-opportunity platform.
This update is based on commit `12fe3864c4a3bc92cc8fb222c3adf670252b9a28` from the team's feature/backend branch.
All 30 routes in the supplied Skill Bridge API Contract are implemented and exercised in automated HTTP integration tests. The health route is additional.

**Development status only:** repositories store data in memory; the database teammate's PostgreSQL/MongoDB schema and connection details were not part of the supplied archive. Neither persistence nor production deployment is implemented. The API explicitly refuses to start under NODE_ENV=production until durable storage is integrated.

## Run locally (PowerShell)

From the project root:

```powershell
cd backend
npm.cmd ci
npm.cmd test
npm.cmd run dev
```

Keep your existing private `.env`; never commit or share it. For a new developer without one, copy `.env.example` to `.env` and generate a strong random JWT_SECRET locally. For example, run the following only to print a fresh random value in your private terminal, then copy it into your .env (do not screenshot it):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The API defaults to http://127.0.0.1:5000/api (also reachable via localhost on normal local IPv4 resolution).
It allows React development origins localhost:5173 and 127.0.0.1:5173. `CORS_ORIGIN` can be set to one explicit origin for local integration.
The development watcher restarts on file changes. **All records and tokens become invalid when the server restarts.** This is intentional for the temporary in-memory repositories.

### Local administrator

Public registration only allows student and company roles. To enable a local development administrator, privately add both variables to your existing `.env`, replacing placeholders and using a unique strong password of at least 12 characters and at most 72 UTF-8 bytes:

```dotenv
ADMIN_EMAIL=replace-with-your-own-admin-email
ADMIN_PASSWORD=replace-with-your-own-strong-password
```

On restart, the server creates the optional administrator with a bcrypt hash. These are development-only settings; no default administrator credentials are shipped. Sign in via POST /auth/login using these details. Never register an admin publicly.
After the database is connected, use a controlled database provisioning mechanism instead of relying on this in-memory startup seed.

## API contract

All paths below are under /api.

| Area | Methods and routes | Count |
|---|---|---:|
| Authentication | POST /auth/register; POST /auth/login; GET /auth/me | 3 |
| Opportunities | GET /opportunities; GET /opportunities/:id; GET /opportunities/mine; POST /opportunities; PUT /opportunities/:id; PATCH /opportunities/:id/close | 6 |
| Applications | POST /applications; GET /applications/my; GET /applications; PATCH /applications/:id/status | 4 |
| Student and skill profiles | GET /students/me; PUT /students/me; GET /students/me/skills; POST /students/me/skills; DELETE /students/me/skills/:skillId; GET /skills | 6 |
| Company profile | GET /companies/me; PUT /companies/me | 2 |
| Notifications | GET /notifications; PATCH /notifications/:id/read | 2 |
| Dashboard | GET /dashboard/stats | 1 |
| Administration | GET /admin/companies; PATCH /admin/companies/:id/status; GET /admin/users; PATCH /admin/users/:id/active; GET /admin/opportunities; DELETE /admin/opportunities/:id | 6 |
| **Total** | | **30** |

## Architecture

- `src/routes`: router registration, route-level role checks and validation.
- `src/middleware`: authentication (JWT), authorization, validation, centralized error handling.
- `src/controllers`: HTTP request/response mapping and status codes.
- `src/services`: business rules, profile operations, matching, application lifecycle, notifications, dashboard and administration.
- `src/repositories`: asynchronous interfaces with temporary in-memory implementations; use these boundaries when PostgreSQL and MongoDB adapters are ready.
- `src/app.js`: composition root, dependency injection and router mounting.
- `src/server.js`: environment loading, optional development admin bootstrap, listener and port error handling.
- `test/`: Node test runner, integration tests against a real local HTTP server and service tests.

## Business-rule decisions to confirm with the team

1. Company status is initially pending. Rejected or inactive owners cannot publish or receive new applications. Pending companies may publish by default to preserve the original development workflow. Set `REQUIRE_COMPANY_APPROVAL=true` to require approval before publication; discuss this open contract question with the team.
2. A student may apply once per available opportunity. The match percentage is captured at submission. Decisions are final after acceptance/rejection; repeating the same decision is idempotent, changing it returns 409. Closed or expired opportunities cannot receive new applications.
3. A company sees only applications for its own opportunities; admins see all. Notifications can only be listed or marked read by their recipient.
4. Dashboard matching means at least one required skill matched; recommendations return up to five highest-ranked opportunities not already applied to. Public opportunity lists exclude closed, expired, deleted and ineligible owners' opportunities.
5. Admin opportunity deletion is a soft deletion, hiding it while preserving application history. Admin accounts cannot be deactivated using the public API.
6. Admin user pagination uses {items, page, totalPages, total} (default limit 9); application dates follow YYYY-MM-DD. The admin-created opportunity uses that administrator as its owner because the contract does not specify a companyId in POST.
7. Skill matching uses normalized exact skill names, deduplicates requirements and returns rounded percentage; no AI model is involved.

## Optional first external service (email)

The application service is connected to a Resend email adapter (provisional provider selection). With no credentials it is disabled and local notifications/events still work. To consent to real email sending, configure a valid `RESEND_API_KEY` and a verified `EMAIL_FROM` address in private .env. Once enabled, messages are submitted to Resend when a student applies or an administrator/company changes a decision. Provider failures are recorded without discarding the application. The test suite uses a mocked provider; no real messages were sent or delivery verified. For production, use a durable outbox/retry strategy, verify recipients, add anti-abuse controls, and review provider and team requirements.

Resend documentation: https://resend.com/docs/api-reference/emails/send-email

## Remaining integration work

- Replace in-memory repositories with the team's PostgreSQL (Users, StudentProfiles, CompanyProfiles, Opportunities, Skills, StudentSkills, OpportunitySkills, Applications, Notifications, Categories) and MongoDB (ApplicationEvents, ActivityLogs, UserPreferences) adapters. Actual schemas and credentials must come from the database teammate. Ensure unique application/email constraints, transactions and durable audit events; do not connect this prototype to production.
- Keep React UI files under the root src/ unchanged in this update. Frontend teammate must replace mock data/auth with the agreed API endpoints; verify field shapes, handling errors, matching and tokens.
- Confirm, configure and test the external email service against a real verified sender and test recipient. Select the second external API with the team based on the contract's open question (skills/professional classification).
- Add production operational controls after persistence, deployment and integration review. Retain the 30-endpoint automated suite and add database, browser, and integration tests. Confirm report claims using actual evidence; do not claim deployment or completed full-stack integration yet.

## Test evidence

See `docs/API-TEST-RESULTS.md`. Re-run the test suite with `npm.cmd test` on Windows.
