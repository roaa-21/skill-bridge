# Skill Bridge — backend integration candidate

This is a reviewable integration of the backend at commit 1fb04af and the database branch archive at commit 32995646e8517d04f9f9d8819df6cef81d920c47. The Git branch histories have not yet been merged. Frontend files are not included or changed.

## Safe review and test (Windows PowerShell)

1. From the project root, confirm `git status --short` is empty. Create a separate integration branch. Extract the supplied ZIP into the project root. It overlays **backend only**, does not include `.env` or dependencies, and retains Reem's initial migration and seed.
2. Keep the DB owner's private `backend/.env` on your machine. Never commit it. No seed or migration is run automatically.
3. Use `cd backend`, `npm.cmd ci`, and `npm.cmd test`. The isolated tests do not connect to PostgreSQL or MongoDB, send real mail, or call a real map provider. Prisma client generation is a postinstall step (or explicitly `npx.cmd prisma generate`); this does not deploy a migration.
4. **The database owner must review and apply the additive integration migration on a suitable database first.** Migration file: `prisma/migrations/20261229010000_application_metadata_soft_delete/migration.sql`. Do not deploy or seed the shared database without the owner's approval. Existing application dates/match values are left null rather than fabricated; new applications always store both.
5. Only after the owner confirms schema compatibility, run `npm.cmd run dev` in backend and check `http://127.0.0.1:5000/api/health`. The server connects to both databases and verifies the new SQL fields/status at startup. No automatic administrator creation; use the account the database owner provisions.
6. Confirm end-to-end behavior with permission on a test database, including real persistence across restart, both user roles, duplicate prevention, applying, bulk status updates, notification IDs, moderation, and the actual frontend. The full integration is not verified until these checks pass.

## Architecture

- Express routes, validation middleware (Zod), controllers, service classes with constructor injection, repositories, response DTOs.
- Composition root: `src/app.js`; server wires real repositories using `src/repositories/index.js`. Memory repositories are for isolated tests only.
- PostgreSQL through Prisma and pg: users, profiles, skills, opportunities, and applications, with match/date snapshot and soft-deletion status.
- MongoDB through Mongoose: notifications, application events, user preferences, and request activity logs.
- Security: JWT, bcrypt, role checks, ownership checks, unique constraints, validated input, safe logs, secrets in environment.
- When persistent mode is used, company approval is required by default; explicitly set `REQUIRE_COMPANY_APPROVAL=false` only if the team chooses the earlier contract policy. Existing pending companies may need admin approval.
- Requests log method, matched route template, status, and duration to stdout and MongoDB (no headers, request bodies, tokens, or raw query strings).
- Map provider: Open-Meteo Geocoding (GeoNames) for the already-published opportunity city; returns candidate coordinates and OpenStreetMap links. Intended for non-commercial academic use. Attribution is returned in the response. See https://open-meteo.com/en/docs/geocoding-api. Frontend still needs a map/link UI.
- Email provider: Resend. Optional `RESEND_API_KEY` and `EMAIL_FROM` using a verified sender. Without configuration, no real email is sent.
- Notifications remain visible in the application; the `notificationsEnabled` preference suppresses email alerts when false. `defaultSort` changes opportunity sorting when no sort query is given; theme is stored for frontend consumption.
- New database notification IDs are MongoDB ObjectId strings. The frontend must treat notification IDs as opaque values (not coerce to numbers).

## API additions (prefix /api)

| Method | Path | Access | Body / result |
|---|---|---|---|
| PATCH | /applications/bulk/status | owning company or admin | { "ids": [1,2], "status": "accepted" } or rejected; updated applicants array; validate ownership of every application before atomic SQL status batch |
| GET | /preferences/me | authenticated | { theme, notificationsEnabled, defaultSort } |
| PUT | /preferences/me | authenticated | { "theme": "dark", "notificationsEnabled": true, "defaultSort": "match" }; light/dark/system, boolean, latest/match |
| DELETE | /opportunities/:id | owning company or admin | 200, soft deletes while preserving application history |
| GET | /opportunities/:id/map | authenticated | { city, source, locations: [{name,country,latitude,longitude,mapUrl}] } |
 
Original 30 HTTP endpoints are retained. Health is additional.

## Verification and limitations

See docs/API-TEST-RESULTS.md. All 23 isolated tests passed using the existing installed Express stack; three database adapter tests use fake clients. The newly required Prisma/Mongoose dependency install could not complete with the offline cache in the assistant environment, so actual Prisma client generation, SQL migration application, persistent database integration, real external API access, and deployment remain unverified. For legacy applications, the new nullable snapshot/date fields remain null unless trustworthy historical values become available. SQL status writes are transactional; Mongo/email side effects are separate operations; a durable outbox or distributed retry mechanism is not implemented. The legacy SQL paginated search helper from the database branch is retained but not wired into the service; the API uses the existing service filtering to preserve company approval and matching behavior, and may need query optimization for large datasets.
