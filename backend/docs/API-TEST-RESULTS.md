# Skill Bridge — API test evidence

Run against the updated backend on 29 December 2026, using Node.js v24.24.0 and the dependencies installed from the supplied package-lock.json. Test command: `npm test`. The HTTP suite started Express on a dynamically assigned localhost port, sent actual HTTP requests, checked response status and shapes, and closed the listener. No database or live email provider was used.

## Results

- 30/30 distinct contract endpoints exercised successfully.
- Additional health endpoint verified.
- Node test runner: 14 tests/subtests passed; 0 failed.
- Server startup, development admin login and occupied-port behavior tested separately.

| Group | Evidence |
|---|---|
| Authentication | registration, login, current user, invalid token, duplicate email, forbidden public admin registration, malformed JSON |
| Student/company | read/update profiles, skill list, case-insensitive duplicates, add/remove skills, role checks |
| Opportunities | create/list/filter/detail/update/mine/close, matching, pagination validation, closed/expired restrictions and owner checks |
| Applications | create, duplicate rejection, application history, company-scoped list, role denial, accept/reject, event records, hasApplied |
| Notifications | recipient-only list/read, wrong-owner denial, read state persisted in memory |
| Dashboard | distinct statistics for student, company and administrator; recommendations use calculated match |
| Admin | approval/rejection, user pagination and activation, token invalidation, protected administrator accounts, moderation and soft deletion |
| Service tests | matching normalization and empty set, configurable approval, mocked email adapter, admin bootstrap, concurrency checks on duplicates and decisions |

The email failure test intentionally mocks HTTP 503; it does not indicate a live service failure.

**Boundaries:** what passed is the development backend behavior using temporary repositories. No production-readiness, SQL/MongoDB integration, frontend integration, live email delivery, load testing or deployment claims are supported by these results.
