# Skill Bridge — backend

The Express API used by the Skill Bridge website. The [main README](../README.md) covers the project, the environment variables, local setup and deployment. This file adds backend details.

## Run and test

1. Run `npm ci`. It also generates the Prisma client; it does not run a migration or the seed.
2. Run `npm test`. The isolated tests do not connect to PostgreSQL or MongoDB, send real mail, or call a real map provider.
3. Copy `.env.example` to `.env` and fill it in. Never commit it.
4. Apply the migrations to your own PostgreSQL database with `npm run migrate`. `20261229000000_init` creates the tables, and `20261229010000_application_metadata_soft_delete` adds the application match and date and the deleted status. Get the database owner's approval before migrating or seeding a shared database.
5. Optionally run `npm run seed` for the admin and demo accounts. The server never creates an administrator itself.
6. Run `npm run dev` and check `http://127.0.0.1:5000/api/health`. At startup the server connects to both databases and checks that the second migration was applied. It stops with a message if something is missing.

In Windows PowerShell, use `npm.cmd` if `npm` is blocked.

## Architecture

- Express routes, validation middleware (Zod), controllers, service classes with constructor injection, repositories, response DTOs.
- Composition root: `src/app.js`; server wires real repositories using `src/repositories/index.js`. Memory repositories are for isolated tests only.
- PostgreSQL through Prisma and pg: users, profiles, skills, opportunities, and applications, with match/date snapshot and soft-deletion status.
- MongoDB through Mongoose: notifications, application events, user preferences, and request activity logs.
- Security: JWT, bcrypt, role checks, ownership checks, unique constraints, validated input, safe logs, secrets in environment.
- When persistent mode is used, company approval is required by default; explicitly set `REQUIRE_COMPANY_APPROVAL=false` only if the team chooses the earlier contract policy. Existing pending companies may need admin approval.
- Requests log method, matched route template, status, and duration to stdout and MongoDB (no headers, request bodies, tokens, or raw query strings).
- Map provider: Open-Meteo Geocoding (GeoNames) for the already-published opportunity city; returns candidate coordinates and OpenStreetMap links. Intended for non-commercial academic use. Attribution is returned in the response. See https://open-meteo.com/en/docs/geocoding-api. The opportunity page shows the result on an OpenStreetMap map.
- Email provider: Resend. Optional `RESEND_API_KEY` and `EMAIL_FROM` using a verified sender. Without configuration, no real email is sent.
- Notifications remain visible in the application; the `notificationsEnabled` preference suppresses email alerts when false. `defaultSort` changes opportunity sorting when no sort query is given; theme is stored here and applied by the frontend.
- Notification IDs are MongoDB ObjectId strings. The frontend must treat notification IDs as opaque values (not coerce to numbers).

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

- All 25 isolated tests pass. They use memory repositories, fake database clients and mock providers, so they do not prove the real databases, email or map service.
- Applications created before the second migration can have a null match or date. New applications always store both.
- SQL status writes are transactional. MongoDB and email side effects are separate operations; a durable outbox or distributed retry mechanism is not implemented.
- Search, the major filter and paging run in PostgreSQL. Sorting by match loads every matching opportunity and sorts in the service, so it may need optimization for large datasets.
