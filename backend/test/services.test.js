const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateMatch } = require("../src/services/matching.service");
const createEmailService = require("../src/services/email.service");
const bootstrapAdmin = require("../src/services/admin-bootstrap.service");
const { canPublish, isAvailable } = require("../src/utils/opportunity-policy");

test("Matching normalizes case, ignores duplicate requirements and handles empty skills", () => {
  assert.deepEqual(calculateMatch(["React", "SQL"], ["react"]), {
    percent: 50, matched: ["React"], missing: ["SQL"]
  });
  assert.equal(calculateMatch(["React", "react", "SQL"], ["React"]).percent, 50);
  assert.equal(calculateMatch([], ["React"]).percent, 0);
});

test("Optional company approval, rejection and disabled owner policy", () => {
  const pending = { role: "company", active: true, status: "pending" };
  assert.equal(canPublish(pending, false), true);
  assert.equal(canPublish(pending, true), false);
  assert.equal(canPublish({ ...pending, status: "approved" }, true), true);
  assert.equal(canPublish({ ...pending, status: "rejected" }, false), false);
  assert.equal(canPublish({ ...pending, active: false }), false);
  assert.equal(isAvailable({ status: "closed", deadline: "2099-01-01" }, pending), false);
  assert.equal(isAvailable({ status: "open", deadline: "2000-01-01" }, pending), false);
});

test("Email adapter disabled by default and sends correct request only with configuration (mock)", async () => {
  const disabled = createEmailService({ fetchImpl: () => { throw Error("Unexpected network"); } });
  const payload = { to: "recipient@example.test", subject: "Update", text: "Message" };
  assert.deepEqual(await disabled.send(payload), { status: "disabled" });

  let calls = 0;
  const enabled = createEmailService({ apiKey: "fake-test-key", from: "sender@example.test",
    fetchImpl: async (url, options) => {
      calls++;
      assert.equal(url, "https://api.resend.com/emails");
      assert.equal(options.method, "POST");
      assert.equal(options.headers.Authorization, "Bearer fake-test-key");
      const body = JSON.parse(options.body);
      assert.deepEqual(body, { from: "sender@example.test", to: ["recipient@example.test"], subject: "Update", text: "Message" });
      return { ok: true };
    }
  });
  assert.deepEqual(await enabled.send(payload), { status: "submitted" });
  assert.equal(calls, 1);

  const failed = createEmailService({ apiKey: "fake", from: "sender@example.test",
    fetchImpl: async () => ({ ok: false, status: 503 }) });
  assert.deepEqual(await failed.send(payload), { status: "failed" });
});

test("Admin bootstrap cannot create a default or weak-password account", async () => {
  const unused = { findByEmail: async () => { throw Error("Unexpected repository call"); } };
  assert.equal(await bootstrapAdmin(unused, {}), false);
  await assert.rejects(bootstrapAdmin(unused, { ADMIN_EMAIL: "admin@example.test", ADMIN_PASSWORD: "short" }), /ADMIN_EMAIL/);
});

test("Concurrent duplicate submissions and final status transition are guarded in repository", async () => {
  const repo = require("../src/repositories/application.repository");
  const result = await Promise.allSettled([
    repo.create({ studentId: 100, opportunityId: 101, match: 80 }),
    repo.create({ studentId: 100, opportunityId: 101, match: 80 })
  ]);
  assert.equal(result.filter(item => item.status === "fulfilled").length, 1);
  const rejected = result.find(item => item.status === "rejected");
  assert.equal(rejected.reason.status, 409);
  const app = result.find(item => item.status === "fulfilled").value;
  const updated = await repo.updateStatus(app.id, "accepted");
  assert.equal(updated.changed, true);
  assert.equal((await repo.updateStatus(app.id, "accepted")).changed, false);
  await assert.rejects(repo.updateStatus(app.id, "rejected"), error => error.status === 409);
});
