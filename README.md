# Skill Bridge

Skill Bridge is a web platform that connects university students with companies offering internships and practical training. Students add their skills and see how well they match each opportunity before they apply. Companies publish opportunities and decide on the applications they receive.

There are three roles:

| Role | What they do |
|---|---|
| **Student** | Keeps a profile and a list of skills, searches opportunities, applies, and follows the result |
| **Company** | Publishes and manages opportunities, and accepts or rejects applicants |
| **Admin** | Approves companies, activates or deactivates accounts, and removes opportunities |

## Live site

- Website: https://skill-bridge-yagi.onrender.com
- API health check: https://skill-bridge-api-jhug.onrender.com/api/health

The API runs on a free server that sleeps after 15 minutes without visits. **The first request can take about a minute.** If the site shows an error or keeps loading, open the health check link, wait for the message "Skill Bridge API is running", and reload the page.

## How to try it

| Role | Demo email |
|---|---|
| Student | `lina@example.test`, `omar@example.test` |
| Company | `nour@example.test` (Olive Software), `rami@example.test` (Atlas Data) |

The passwords and the admin login are given privately with the submission. They are not stored in this repository.

You can also create your own student or company account from the **Create one** link on the login page. Admin accounts cannot be created on the site.

The walkthroughs below follow one application from start to finish. Accepting, rejecting, closing and deleting cannot be undone, so please test them on an opportunity you created yourself.

**1. Company** (Nour)

1. Log in. The dashboard shows the approval status and the application numbers.
2. Open **Add Opportunity**, fill in the form and publish it.
3. Open **My Opportunities** to edit, close or delete it. Keep it open for the next steps.

**2. Student** (Lina or Omar)

1. Log in and open **My Skills**. Add or remove a skill.
2. Open **Opportunities**. Search, filter by major, or sort by **Best match**.
3. Open the new opportunity. The page shows the match percentage, the matched and missing skills, and a map of the city.
4. Press **Apply Now**, then open **My Applications**. The status is pending.

**3. Company again** (Nour)

1. Open **Notifications** to see the new application.
2. Open **Applicants**, choose the opportunity, and accept or reject the student. To decide on several applicants together, select them first.

The student then finds the decision in **My Applications** and **Notifications**.

**4. Admin**

1. Log in. The dashboard shows the totals, the applications by status, and the companies waiting for approval.
2. Approve or reject a waiting company. To have one to test with, register a new company account first.
3. Open **Users** to filter accounts by role and to activate or deactivate one.
4. Open **Opportunities** to view or delete any opportunity, and **Applications** to view all applications by status.

## Main features

- **Skill match:** each opportunity is compared with the student's skills and gets a percentage, with the matched and missing skills listed.
- **Recommendations:** the student dashboard suggests up to five matching opportunities that the student has not applied to.
- **Search:** by title, company or skill, with a major filter, sorting and pages.
- **Applications:** one application per student for each opportunity. The match is saved when the student applies, so later skill changes do not alter it.
- **Group decisions:** a company can accept or reject several applicants at once.
- **Company approval:** a new company cannot publish until an admin approves it. This is the default setting.
- **Notifications:** companies are told about new applications, and students about decisions.
- **Preferences:** light, dark or device theme, notification alerts, and the default order of opportunities.
- **City map** on each opportunity page for signed-in users.
- **Layout** that adapts to phones and tablets.
- **Security:** hashed passwords (bcrypt), signed login tokens (JWT) that last one hour, role and ownership checks in the API, and validation of incoming data.

## Technologies

| Part | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router, React Hook Form, Zod, Axios |
| Backend | Node.js, Express 5, Zod, JWT, bcrypt |
| Databases | PostgreSQL with Prisma, MongoDB with Mongoose |

The project uses two databases, and both are required:

| Database | What it stores | Why |
|---|---|---|
| **PostgreSQL** | Users, student and company profiles, skills, opportunities, applications | This data is closely related and needs strict rules, such as one application per student for each opportunity |
| **MongoDB** | Notifications, application history events, user preferences, request logs | These are simple, separate records |

The request logs hold the method, route, status, duration and user ID. They do not hold passwords, tokens or form contents.

## Project structure

```text
skill-bridge/
├── index.html, vite.config.js, package.json   Frontend setup
├── .env.example            Frontend variable
├── public/                 Icons
├── src/                    Frontend (React)
│   ├── api/                Calls to the backend
│   ├── components/         Shared interface parts
│   ├── context/            Signed-in user and preferences
│   ├── hooks/              Data loading, pages, confirmation dialogs
│   ├── layouts/            Public and dashboard layouts
│   ├── pages/              Pages by role: public, student, company, admin, shared
│   ├── routes/             Page protection by role
│   ├── styles/             CSS
│   └── utils/              Dates, theme, error messages
└── backend/                Backend (Express), with its own package.json
    ├── .env.example        Backend variables
    ├── docs/               API test notes
    ├── prisma/             PostgreSQL schema, migrations and demo data (seed)
    ├── src/
    │   ├── app.js          Connects all the parts
    │   ├── server.js       Connects to the databases and starts the server
    │   ├── routes/         API addresses and permitted roles
    │   ├── validators/     Rules for incoming data
    │   ├── middleware/     Login check, validation, logging, errors
    │   ├── controllers/    Read the request and send the response
    │   ├── services/       Application rules
    │   ├── repositories/   Database access (memory/ is used by the tests)
    │   ├── models/         MongoDB models
    │   └── utils/          Small helpers
    └── test/               Automated tests
```

See [backend/README.md](backend/README.md) for more about the backend.

## Run it locally

### Requirements

- Node.js 22.13 or later in version 22, or version 24 or later
- An empty PostgreSQL database, local or hosted. The database user must be allowed to create the `citext` extension.
- A MongoDB database, local or hosted

Use your own databases, not the live ones. In Windows PowerShell, if `npm` is blocked, write `npm.cmd` instead.

### 1. Install

From the project folder:

```bash
npm ci
cd backend
npm ci
```

### 2. Set the environment variables

In `backend/`, copy `.env.example` to a new file named `.env` and fill it in. Git ignores this file.

| Variable | Needed | Meaning |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret that signs login tokens, at least 32 characters |
| `PORT` | No | Backend port, 5000 by default |
| `HOST` | No | Network address the server listens on, `127.0.0.1` by default |
| `CORS_ORIGIN` | No | Website addresses allowed to call the API, separated by commas. The default allows port 5173 on this computer |
| `REQUIRE_COMPANY_APPROVAL` | No | `true`: an admin must approve a company before it can publish. This is also the default |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | For the seed | The admin account that the seed creates |
| `DEMO_PASSWORD` | For the seed | Password for the four demo accounts. Without it they get random passwords and you cannot log in with them |
| `RESEND_API_KEY`, `EMAIL_FROM` | No | Email service key and sender address. Email is off without them |
| `NODE_ENV` | No | Running mode. No change is needed for local use |

This command creates a random value for `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The frontend has one variable, `VITE_API_URL`, the backend address ending in `/api`. The default is `http://localhost:5000/api`, so you only need it if your backend runs elsewhere. In that case, copy `.env.example` in the project folder to `.env.local`.

### 3. Create the tables and demo data

From `backend/`:

```bash
npm run migrate
npm run seed
```

`migrate` creates the PostgreSQL tables. MongoDB needs no migration. `seed` is optional: it adds the admin, two students, two companies and three opportunities, and skips the ones that already exist.

### 4. Start the backend

From `backend/`:

```bash
npm run dev
```

Check http://localhost:5000/api/health.

### 5. Start the frontend

In a second terminal, from the project folder:

```bash
npm run dev
```

Open http://localhost:5173.

**After a new seed, the demo companies are waiting for approval, so the opportunities list is empty.** Log in with your admin account and approve both companies on the dashboard.

## Run the tests

From `backend/`:

```bash
npm test
```

All 25 tests should pass. They need no `.env` file, database or internet connection, because they use data in memory and simulated outside services. They cover the API endpoints, permissions, validation, matching and group decisions.

The frontend has no automated tests. From the project folder you can check it with:

```bash
npm run lint
npm run build
```

`lint` currently shows a few warnings but no errors.

## External services

| Service | Used for | Key |
|---|---|---|
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | Finding the coordinates of an opportunity's city. Only the city name is sent | Not needed |
| [OpenStreetMap](https://www.openstreetmap.org) | Showing the map | Not needed |
| [Resend](https://resend.com) | Email alerts | **Needed** |
| Google Fonts | The website font | Not needed |

**Email needs its own key and is off without it.** It works only when both `RESEND_API_KEY` and `EMAIL_FROM` are set. Without them no email is sent, and notifications inside the site still work.

Email is turned on for the live site. No custom domain is verified with Resend, so email is delivered only to the address of the Resend account owner. Other users, including the demo accounts, see their notifications inside the site only.

## Deployment

The website and API run on Render, PostgreSQL on Neon, and MongoDB on Atlas. Secret values are set in the Render dashboard, never in Git.

**Databases**

1. Create a PostgreSQL database on Neon and a MongoDB database on Atlas. In Atlas, allow network access from Render.
2. Run `npm run migrate` from `backend/` with `DATABASE_URL` set to the Neon database. Deploying does not run migrations.

**Backend** (Render Web Service, root directory `backend`)

- Build command: `npm ci --include=dev`
- Start command: `npm start`
- Health check path: `/api/health`
- Required variables: `HOST` (use `0.0.0.0`), `CORS_ORIGIN` (the website address), `JWT_SECRET`, `DATABASE_URL`, `MONGODB_URI`
- Optional variables: `REQUIRE_COMPANY_APPROVAL`, `RESEND_API_KEY`, `EMAIL_FROM`
- Render sets `PORT` itself

**Frontend** (Render Static Site, root of the repository)

- Build command: `npm ci --include=dev && npm run build`
- Publish directory: `dist`
- Required variable: `VITE_API_URL` (the backend address ending in `/api`). Build again after changing it.
- Rewrite rule: `/*` to `/index.html`, so that pages such as `/student` open directly

## Known limitations

- The free server sleeps, so the first visit is slow.
- There is no password reset, password change or email address verification.
- A login lasts one hour. After that the user must log in again.
- Skill matching compares names and ignores only upper and lower case. "JS" and "JavaScript" count as different skills.
- Files cannot be uploaded. A student can only save a link to a CV or portfolio.
- The Applicants page shows each student's name and match, but not their full profile or portfolio link.
- Decisions on applications are final, and a closed opportunity cannot be opened again.
- The admin pages list only companies waiting for approval. Changing an earlier decision is possible only through the API.
- Notifications do not appear instantly. They update when the user opens another page.
- On the live site, email reaches only the address of the Resend account owner, because no custom domain is verified. Sending to all users needs a verified domain.
- The map shows the city, not the exact workplace.
- An application and its notification are saved in different databases. If MongoDB fails at that moment, the application is saved but the notification can be lost.
- The automated tests do not cover the frontend, the real databases or the real outside services.
