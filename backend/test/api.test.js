const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomBytes } = require("node:crypto");

// Always use isolated process-local data and never send real test emails.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.REQUIRE_COMPANY_APPROVAL = "false";
delete process.env.CORS_ORIGIN;
delete process.env.RESEND_API_KEY;
delete process.env.EMAIL_FROM;

const repos = require("../src/repositories").memoryRepositories();
const app = require("../src/app")(repos);
const { userRepository, eventRepository } = repos;
const bootstrapAdmin = require("../src/services/admin-bootstrap.service");

test("All 30 Skill Bridge contract endpoints + validation and ownership", async t => {
  const adminEmail = "admin@example.test";
  const password = "TestOnlyPassword!123";
  await bootstrapAdmin(userRepository, { ADMIN_EMAIL: adminEmail, ADMIN_PASSWORD: password });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  const successful = new Set();

  async function request(method, path, status, token, body, endpoint) {
    const headers = { Origin: "http://localhost:5173" };
    if (token) headers.Authorization = "Bearer " + token;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const res = await fetch(base + path, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body)
    });
    const raw = await res.text();
    assert.equal(res.status, status, method + " " + path + " returned " + raw);
    assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
    if (endpoint) successful.add(method + " " + endpoint);
    const result = raw ? JSON.parse(raw) : undefined;
    if (status >= 400) assert.equal(typeof result.message, "string");
    return result;
  }
  const reg = (role, email, name, organization) => request("POST", "/auth/register", 201, null,
    { role, email, name, organization, password }, "/auth/register");
  const login = (email, pwd = password, status = 200) => request("POST", "/auth/login", status, null,
    { email, password: pwd }, status === 200 ? "/auth/login" : undefined);
  const verifyNoSecret = data => assert.doesNotMatch(JSON.stringify(data), /passwordHash|jwtSecret/);

  let student, student2, company, company2, admin, main, second, outsider, firstApplication, secondApplication, companyNotification;
  const opportunityBody = {
    title: "Frontend internship", description: "Learn modern web development with a mentor.",
    skills: ["React", "CSS"], requirements: ["Basic web development"],
    duration: "3 months", deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    major: "Software Development", city: "Gaza"
  };
  await t.test("Health and authentication, including duplicate, invalid and admin registration rules", async () => {
    await request("GET", "/health", 200);
    student = await reg("student", "student@example.test", "Student One", "IUG");
    student2 = await reg("student", "student2@example.test", "Student Two", "IUG");
    company = await reg("company", "company@example.test", "Manager One", "Company One");
    company2 = await reg("company", "company2@example.test", "Manager Two", "Company Two");
    admin = await login(adminEmail);
    verifyNoSecret(student);
    await request("POST", "/auth/register", 409, null,
      { role: "student", email: "student@example.test", name: "Student One", organization: "IUG", password });
    await request("POST", "/auth/register", 400, null,
      { role: "admin", email: "bad@example.test", name: "Bad Admin", organization: "IUG", password });
    assert.equal((await login("student@example.test")).user.id, student.user.id);
    await login("student@example.test", "WrongPassword", 401);
    assert.equal((await request("GET", "/auth/me", 200, student.token, undefined, "/auth/me")).id, student.user.id);
    await request("GET", "/auth/me", 401);
    await request("GET", "/auth/me", 401, "bad-token");
    const badJson = await fetch(base + "/auth/register", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: "{" });
    assert.equal(badJson.status, 400);
  });
  await t.test("Student profile and skills CRUD, company profile and role boundaries", async () => {
    const get = await request("GET", "/students/me", 200, student.token, undefined, "/students/me");
    assert.equal(get.university, "IUG");
    const profile = await request("PUT", "/students/me", 200, student.token,
      { name: "Student One", university: "IUG", major: "Software Development", bio: "Developer", portfolio: "" }, "/students/me");
    assert.equal(profile.major, "Software Development");
    await request("PUT", "/students/me", 400, student.token, {});
    await request("GET", "/students/me", 403, company.token);
    const skills = await request("GET", "/skills", 200, undefined, undefined, "/skills");
    assert(skills.some(s => s.name === "React"));
    const react = await request("POST", "/students/me/skills", 201, student.token, { name: "react" }, "/students/me/skills");
    assert.equal(react.name, "React");
    await request("POST", "/students/me/skills", 409, student.token, { name: "React" });
    const sql = await request("POST", "/students/me/skills", 201, student.token, { name: "SQL" });
    const mine = await request("GET", "/students/me/skills", 200, student.token, undefined, "/students/me/skills");
    assert.equal(mine.length, 2);
    await request("DELETE", "/students/me/skills/" + sql.id, 204, student.token, undefined, "/students/me/skills/:skillId");
    await request("DELETE", "/students/me/skills/" + sql.id, 404, student.token);
    await request("DELETE", "/students/me/skills/0", 400, student.token);
    assert.equal((await request("GET", "/students/me/skills", 200, student.token)).length, 1);
    const companyProfile = await request("GET", "/companies/me", 200, company.token, undefined, "/companies/me");
    assert.equal(companyProfile.name, "Company One");
    assert.equal(companyProfile.status, "pending");
    const updated = await request("PUT", "/companies/me", 200, company.token, {
      name: "Updated Company", description: "Software company", city: "Gaza", website: "https://example.com",
      status: "approved"
    }, "/companies/me");
    assert.equal(updated.name, "Updated Company");
    assert.equal(updated.status, "pending", "a company cannot approve itself");
    await request("GET", "/companies/me", 403, student.token);
  });
  await t.test("Opportunity create, list, filters, detail matching, mine, update, ownership", async () => {
    await request("POST", "/opportunities", 401, null, opportunityBody);
    await request("POST", "/opportunities", 403, student.token, opportunityBody);
    await request("POST", "/opportunities", 400, company.token, { ...opportunityBody, deadline: "2027-02-30" });
    main = await request("POST", "/opportunities", 201, company.token, opportunityBody, "/opportunities");
    second = await request("POST", "/opportunities", 201, company.token, { ...opportunityBody, title: "React Internship", skills: ["React"] });
    outsider = await request("POST", "/opportunities", 201, company2.token, { ...opportunityBody, title: "Other Company" });
    const guest = await request("GET", "/opportunities?search=Frontend&major=Software%20Development&page=1&limit=1", 200, undefined, undefined, "/opportunities");
    assert.equal(guest.total, 1);
    assert.equal(guest.items[0].company, "Updated Company");
    assert.equal(Object.hasOwn(guest.items[0], "match"), false);
    const ranked = await request("GET", "/opportunities?sort=match", 200, student.token);
    assert.equal(ranked.items[0].id, second.id);
    assert.equal(ranked.items[0].match, 100);
    await request("GET", "/opportunities?limit=101", 400);
    await request("GET", "/opportunities?sort=unknown", 400);
    const detail = await request("GET", "/opportunities/" + main.id, 200, student.token, undefined, "/opportunities/:id");
    assert.deepEqual(detail.match, { percent: 50, matched: ["React"], missing: ["CSS"] });
    assert.equal(detail.hasApplied, false);
    const guestDetail = await request("GET", "/opportunities/" + main.id, 200);
    assert.equal(Object.hasOwn(guestDetail, "hasApplied"), false);
    const my = await request("GET", "/opportunities/mine", 200, company.token, undefined, "/opportunities/mine");
    assert.equal(my.length, 2);
    await request("GET", "/opportunities/mine", 403, student.token);
    await request("PUT", "/opportunities/" + main.id, 403, company2.token, opportunityBody);
    main = await request("PUT", "/opportunities/" + main.id, 200, company.token,
      { ...opportunityBody, title: "Updated Frontend Internship" }, "/opportunities/:id");
    assert.equal(main.title, "Updated Frontend Internship");
  });
  await t.test("Applications: create, duplicate, validation, history, ownership, decisions, events", async () => {
    await request("POST", "/applications", 403, company.token, { opportunityId: main.id });
    await request("POST", "/applications", 400, student.token, { opportunityId: "1" });
    await request("POST", "/applications", 404, student.token, { opportunityId: 9999 });
    firstApplication = await request("POST", "/applications", 201, student.token,
      { opportunityId: main.id }, "/applications");
    secondApplication = await request("POST", "/applications", 201, student2.token, { opportunityId: main.id });
    assert.equal(firstApplication.status, "pending");
    await request("POST", "/applications", 409, student.token, { opportunityId: main.id });
    assert.equal((await request("GET", "/opportunities/" + main.id, 200, student.token)).hasApplied, true);
    const mine = await request("GET", "/applications/my", 200, student.token, undefined, "/applications/my");
    assert.equal(mine.length, 1);
    assert.equal(mine[0].opportunity.company, "Updated Company");
    assert.match(mine[0].date, /^\d{4}-\d{2}-\d{2}$/);
    const applicants = await request("GET", "/applications?opportunityId=" + main.id, 200, company.token, undefined, "/applications");
    assert.equal(applicants.length, 2);
    assert.equal(applicants.find(a => a.id === firstApplication.id).match, 50);
    verifyNoSecret(applicants);
    assert.deepEqual(await request("GET", "/applications", 200, company2.token), []);
    await request("GET", "/applications?opportunityId=" + main.id, 403, company2.token);
    await request("GET", "/applications", 403, student.token);
    await request("PATCH", "/applications/" + firstApplication.id + "/status", 403, company2.token, { status: "accepted" });
    await request("PATCH", "/applications/" + firstApplication.id + "/status", 400, company.token, { status: "pending" });
    const accept = await request("PATCH", "/applications/" + firstApplication.id + "/status", 200,
      company.token, { status: "accepted" }, "/applications/:id/status");
    assert.equal(accept.status, "accepted");
    await request("PATCH", "/applications/" + firstApplication.id + "/status", 200, company.token, { status: "accepted" });
    await request("PATCH", "/applications/" + firstApplication.id + "/status", 409, company.token, { status: "rejected" });
    await request("PATCH", "/applications/" + secondApplication.id + "/status", 200, admin.token, { status: "rejected" });
    const events = await eventRepository.findByApplicationId(firstApplication.id);
    assert.deepEqual(events.map(e => e.type), ["submitted", "email_disabled", "accepted", "email_disabled"]);
  });
  await t.test("Notifications: owner-scoped list, read, isolation, unauthenticated request", async () => {
    const companyNotifications = await request("GET", "/notifications", 200, company.token, undefined, "/notifications");
    assert.equal(companyNotifications.length, 2);
    assert.equal(companyNotifications[0].read, false);
    companyNotification = companyNotifications[0];
    const notes = await request("GET", "/notifications", 200, student.token);
    assert.equal(notes.length, 1);
    assert.match(notes[0].message, /accepted/);
    assert.equal(Object.hasOwn(notes[0], "userId"), false);
    await request("PATCH", "/notifications/" + companyNotification.id + "/read", 404, student.token);
    const updated = await request("PATCH", "/notifications/" + companyNotification.id + "/read", 200, company.token, undefined, "/notifications/:id/read");
    assert.equal(updated.read, true);
    assert.equal((await request("GET", "/notifications", 200, company.token))[0].read, true);
    await request("GET", "/notifications", 401);
  });
  await t.test("Dashboard statistics are role-specific and computed from data", async () => {
    const studentStats = await request("GET", "/dashboard/stats", 200, student.token, undefined, "/dashboard/stats");
    assert.equal(studentStats.applicationsSent, 1);
    assert.equal(studentStats.accepted, 1);
    assert.equal(studentStats.pending, 0);
    assert.equal(studentStats.matchingOpportunities, 3);
    assert.equal(studentStats.recommended[0].id, second.id);
    assert.equal(studentStats.recommended.some(item => item.id === main.id), false);
    assert.deepEqual(await request("GET", "/dashboard/stats", 200, company.token), {
      publishedOpportunities: 2, applicationsReceived: 2, accepted: 1, pending: 0
    });
    assert.deepEqual(await request("GET", "/dashboard/stats", 200, admin.token), {
      students: 2, companies: 2, opportunities: 3, applications: 2,
      applicationsByStatus: { pending: 0, accepted: 1, rejected: 1 }
    });
    await request("GET", "/dashboard/stats", 401);
  });
  await t.test("Admin: company approvals, listing, user activation, moderation, role protection", async () => {
    await request("GET", "/admin/users", 403, company.token);
    await request("GET", "/admin/companies", 401);
    const pending = await request("GET", "/admin/companies?status=pending", 200, admin.token, undefined, "/admin/companies");
    assert.equal(pending.length, 2);
    const rejected = await request("PATCH", "/admin/companies/" + company2.user.id + "/status", 200,
      admin.token, { status: "rejected" }, "/admin/companies/:id/status");
    assert.equal(rejected.status, "rejected");
    await request("GET", "/opportunities/" + outsider.id, 404);
    await request("POST", "/opportunities", 403, company2.token, opportunityBody);
    await request("PATCH", "/admin/companies/" + company2.user.id + "/status", 200, admin.token, { status: "approved" });
    assert.equal((await request("GET", "/companies/me", 200, company2.token)).status, "approved");
    await request("GET", "/opportunities/" + outsider.id, 200);
    const users = await request("GET", "/admin/users?role=student&page=1&limit=1", 200, admin.token, undefined, "/admin/users");
    assert.equal(users.total, 2);
    assert.equal(users.items.length, 1);
    verifyNoSecret(users);
    await request("GET", "/admin/users?role=superuser", 400, admin.token);
    const inactive = await request("PATCH", "/admin/users/" + student2.user.id + "/active", 200,
      admin.token, { active: false }, "/admin/users/:id/active");
    assert.equal(inactive.active, false);
    await request("GET", "/auth/me", 401, student2.token);
    await login("student2@example.test", password, 401);
    await request("PATCH", "/admin/users/" + student2.user.id + "/active", 200, admin.token, { active: true });
    await login("student2@example.test");
    await request("PATCH", "/admin/users/" + admin.user.id + "/active", 403, admin.token, { active: false });
    const all = await request("GET", "/admin/opportunities", 200, admin.token, undefined, "/admin/opportunities");
    assert.equal(all.length, 3);
    await request("DELETE", "/admin/opportunities/" + main.id, 403, company.token);
    await request("DELETE", "/admin/opportunities/" + main.id, 200, admin.token, undefined, "/admin/opportunities/:id");
    await request("GET", "/opportunities/" + main.id, 404);
    const history = await request("GET", "/applications/my", 200, student.token);
    assert.equal(history[0].opportunity.title, "Updated Frontend Internship");
    await request("DELETE", "/admin/opportunities/" + main.id, 404, admin.token);
    await request("PATCH", "/opportunities/" + main.id + "/close", 404, company.token);
    await request("PATCH", "/applications/" + firstApplication.id + "/status", 409, admin.token, { status: "accepted" });
  });
  await t.test("Close and expired opportunity restrictions", async () => {
    await request("PATCH", "/opportunities/" + second.id + "/close", 403, company2.token);
    const closed = await request("PATCH", "/opportunities/" + second.id + "/close", 200,
      company.token, undefined, "/opportunities/:id/close");
    assert.equal(closed.status, "closed");
    await request("POST", "/applications", 409, student.token, { opportunityId: second.id });
    const day = offset => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
    const rejected = await request("POST", "/opportunities", 400, company.token, { ...opportunityBody, deadline: day(-1) });
    assert.deepEqual(rejected.errors, { deadline: "The deadline cannot be in the past" });
    await request("PUT", "/opportunities/" + second.id, 400, company.token, { ...opportunityBody, deadline: day(-1) });
    // An opportunity gets old with time, so create it without the API.
    const expired = await repos.opportunityRepository.create(
      { ...opportunityBody, title: "Expired opportunity", deadline: "2000-01-01", companyId: company.user.id });
    await request("POST", "/applications", 409, student.token, { opportunityId: expired.id });
    const guest = await request("GET", "/opportunities", 200);
    assert.deepEqual(guest.items.map(item => item.id), [outsider.id]);
    const oldClosed = await request("PATCH", "/opportunities/" + expired.id + "/close", 200, company.token);
    assert.equal(oldClosed.status, "closed");
    await request("GET", "/not-a-route", 404);
  });
  assert.equal(successful.size, 30, [...successful].sort().join("\n"));
  t.diagnostic("30/30 unique API Contract endpoints exercised successfully (health check additional).");
});
