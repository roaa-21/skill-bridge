# Integration candidate — test evidence

Command: `npm test` (Node v24.24.0, isolated memory repositories and injected mock providers).
Result: **23 passed, 0 failed**. 30/30 original API contract endpoints, plus health and all five additions. Previously implemented application coverage retained; test count includes nested Node test cases.

- Authentication/profile/skills, opportunities, match, applications and authorization, notifications, dashboard, admin, expiry/close behavior.
- Preferences (defaults, validation, isolation), map lookup/caching/error handling (mock), bulk accept/reject including ownership and invalid transition rollback, snapshot preservation after skill removal, company deletion and retained history, no sensitive request-log values.
- Database adapter DTO, transition transaction invocation and Mongo notification ownership tests use fake Prisma/Mongo clients. These are not live database tests.
- Email fake-provider success/disabled/failure tests; no actual email sent.
- Source syntax checks passed.

Actual Prisma dependencies could not be installed from the available offline cache. Prisma generate, shared DB migration, connection, real external email/map and frontend end-to-end tests are pending. Do not claim production deployment or persistent integration success until independently verified.
