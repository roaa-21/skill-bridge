# API test results

Command: `npm test` (Node v24.13.0, isolated memory repositories and injected mock providers).
Result: **25 passed, 0 failed**. 30/30 original API contract endpoints, plus health and all five additions. Previously implemented application coverage retained; test count includes nested Node test cases.

- Authentication/profile/skills, opportunities, match, applications and authorization, notifications, dashboard, admin, expiry/close behavior.
- Preferences (defaults, validation, isolation), map lookup/caching/error handling (mock), bulk accept/reject including ownership and invalid transition rollback, snapshot preservation after skill removal, company deletion and retained history, no sensitive request-log values.
- Database adapter DTO, transition transaction invocation and Mongo notification ownership tests use fake Prisma/Mongo clients. These are not live database tests.
- Email fake-provider success/disabled/failure tests; no actual email sent.
- Source syntax checks passed.

## Live site

The site is deployed: https://skill-bridge-yagi.onrender.com

The automated tests do not use the real databases or outside services. These parts were checked by hand on the live site:

- Applying to an opportunity
- Accepting an application
- Notifications
- The city map
- Email through Resend. No custom domain is verified, so it is delivered only to the address of the Resend account owner.
