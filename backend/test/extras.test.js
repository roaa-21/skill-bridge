const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomBytes } = require("crypto");
const createApp = require("../src/app");
const { memoryRepositories } = require("../src/repositories");
const MapService = require("../src/services/map.service");

test("Extra API endpoints: preferences, map, atomic bulk decisions, company delete, stored match and safe logging", async t => {
  const repos = memoryRepositories();
  let mapCalls = 0;
  const emails = [];
  const map = new MapService({ fetchImpl: async url => {
    mapCalls++;
    const u = new URL(url);
    assert.equal(u.origin, "https://geocoding-api.open-meteo.com");
    assert.equal(u.searchParams.get("name"), "Gaza");
    return { ok: true, json: async () => ({ results: [{ name: "Gaza", latitude: 31.5, longitude: 34.47, country: "Palestine" }] }) };
  }});
  const app = createApp(repos, { env: { NODE_ENV: "test", JWT_SECRET: randomBytes(32).toString("hex"), REQUIRE_COMPANY_APPROVAL: "false" },
    map, email: { async send(data) { emails.push(data); return { status: "submitted" }; } } });
  const server = app.listen(0,"127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  async function call(method, path, status, token, body) {
    const res = await fetch(base+path, { method, headers: {
      ...(token ? { Authorization: "Bearer "+token } : {}),
      ...(body ? { "Content-Type": "application/json" } : {})
    }, body: body ? JSON.stringify(body) : undefined });
    const raw = await res.text();
    assert.equal(res.status,status,method+" "+path+": "+raw);
    return raw ? JSON.parse(raw) : undefined;
  }
  const createUser = (role, suffix) => call("POST","/auth/register",201,null,
    { role, name:"Test "+suffix, email:suffix+"@example.test", organization:"IUG", password:"TestOnlyPassword123!" });
  const [a,b,c,d,owner,other] = await Promise.all([
    createUser("student","first"), createUser("student","second"), createUser("student","third"),
    createUser("student","fourth"), createUser("company","owner"), createUser("company","other")
  ]);
  await t.test("Three settings persisted and private; invalid input rejected", async () => {
    assert.deepEqual(await call("GET","/preferences/me",200,a.token),
      {theme:"system",notificationsEnabled:true,defaultSort:"latest"});
    const preference = {theme:"dark",notificationsEnabled:false,defaultSort:"match"};
    assert.deepEqual(await call("PUT","/preferences/me",200,a.token,preference),preference);
    assert.deepEqual(await call("GET","/preferences/me",200,a.token),preference);
    assert.equal((await call("GET","/preferences/me",200,b.token)).theme,"system");
    await call("PUT","/preferences/me",400,a.token,{...preference,theme:"invalid"});
    await call("GET","/preferences/me",401);
  });
  const body = { title:"Frontend internship",description:"Learn web development with a mentor",skills:["React","CSS"],requirements:[],
    duration:"3 months",deadline:"2099-01-01",major:"CS",city:"Gaza" };
  const opp = await call("POST","/opportunities",201,owner.token,body);
  const opp2 = await call("POST","/opportunities",201,other.token,body);
  await t.test("Map uses provider with opportunity city only and caches", async () => {
    const location = await call("GET","/opportunities/"+opp.id+"/map",200,a.token);
    assert.equal(location.locations[0].latitude,31.5);
    assert.match(location.locations[0].mapUrl,/openstreetmap/);
    await call("GET","/opportunities/"+opp.id+"/map",200,a.token);
    assert.equal(mapCalls,1);
    await call("GET","/opportunities/"+opp.id+"/map",401);
  });
  const skill = await call("POST","/students/me/skills",201,a.token,{name:"React"});
  const aa = await call("POST","/applications",201,a.token,{opportunityId:opp.id});
  const bb = await call("POST","/applications",201,b.token,{opportunityId:opp.id});
  const cc = await call("POST","/applications",201,c.token,{opportunityId:opp.id});
  const dd = await call("POST","/applications",201,d.token,{opportunityId:opp.id});
  const foreign = await call("POST","/applications",201,c.token,{opportunityId:opp2.id});
  await call("DELETE","/students/me/skills/"+skill.id,204,a.token);
  await t.test("Match is a submission snapshot and invalid or foreign batch changes nothing", async () => {
    const before = await repos.applicationRepository.findById(aa.id);
    assert.equal(before.match,50);
    await call("PATCH","/applications/bulk/status",403,owner.token,{ids:[aa.id,foreign.id],status:"accepted"});
    assert.equal((await repos.applicationRepository.findById(aa.id)).status,"pending");
    await call("PATCH","/applications/bulk/status",400,owner.token,{ids:[aa.id,aa.id],status:"accepted"});
    await call("PATCH","/applications/bulk/status",403,a.token,{ids:[aa.id,bb.id],status:"accepted"});
    const accepted = await call("PATCH","/applications/bulk/status",200,owner.token,{ids:[aa.id,bb.id],status:"accepted"});
    assert.equal(accepted.length,2);
    assert(accepted.every(row => row.status==="accepted"));
    assert.equal(accepted.find(row=>row.id===aa.id).match,50);
    assert(!emails.some(data=>data.to===a.user.email));
    await call("PATCH","/applications/bulk/status",409,owner.token,{ids:[cc.id,aa.id],status:"rejected"});
    assert.equal((await repos.applicationRepository.findById(cc.id)).status,"pending");
    const rejected = await call("PATCH","/applications/bulk/status",200,owner.token,{ids:[cc.id,dd.id],status:"rejected"});
    assert(rejected.every(row=>row.status==="rejected"));
    const count=emails.length;
    await call("PATCH","/applications/bulk/status",200,owner.token,{ids:[cc.id,dd.id],status:"rejected"});
    assert.equal(emails.length,count);
  });
  await t.test("Company deletion authorized, history retained, logging omits secrets", async () => {
    await call("DELETE","/opportunities/"+opp.id,403,other.token);
    await call("DELETE","/opportunities/"+opp.id,200,owner.token);
    await call("GET","/opportunities/"+opp.id,404,a.token);
    const history = await call("GET","/applications/my",200,a.token);
    assert(history.some(row=>row.id===aa.id));
    await call("GET","/opportunities?search=SECRET_TEST_QUERY",200,a.token);
    await new Promise(resolve=>setImmediate(resolve));
    const logs = await repos.activityLogRepository.findByUserId(a.user.id);
    assert(logs.some(row=>row.details.status===200));
    assert.doesNotMatch(JSON.stringify(logs),/SECRET_TEST_QUERY|Bearer|TestOnlyPassword/);
  });
});
test("CORS_ORIGIN accepts several origins and refuses the others", async t => {
  const app = createApp(memoryRepositories(), { env: { NODE_ENV: "test", JWT_SECRET: randomBytes(32).toString("hex"),
    CORS_ORIGIN: "https://one.example.test/, https://two.example.test" } });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const allowed = async origin => (await fetch("http://127.0.0.1:" + server.address().port + "/api/health",
    { headers: { Origin: origin } })).headers.get("access-control-allow-origin");
  assert.equal(await allowed("https://one.example.test"), "https://one.example.test");
  assert.equal(await allowed("https://two.example.test"), "https://two.example.test");
  assert.equal(await allowed("https://other.example.test"), null);
});
test("Lists make the same number of repository calls for 2 rows and for 12", async t => {
  const repos = memoryRepositories();
  let calls = 0;
  const counted = Object.fromEntries(Object.entries(repos).map(([name, repo]) => [name, new Proxy(repo, {
    get: (target, key) => typeof target[key] === "function" && name !== "activityLogRepository"
      ? (...args) => { calls++; return target[key](...args); } : target[key]
  })]));
  const app = createApp(counted, { env: { NODE_ENV: "test", JWT_SECRET: randomBytes(32).toString("hex"), REQUIRE_COMPANY_APPROVAL: "false" } });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  const password = "TestOnlyPassword123!";
  await require("../src/services/admin-bootstrap.service")(repos.userRepository,
    { ADMIN_EMAIL: "count-admin@example.test", ADMIN_PASSWORD: password });
  const post = async (path, body) => (await fetch(base + path, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
  const student = await post("/auth/register", { role: "student", name: "Count Student", email: "count-s@example.test", organization: "IUG", password });
  const company = await post("/auth/register", { role: "company", name: "Count Owner", email: "count-c@example.test", organization: "Count Company", password });
  const admin = await post("/auth/login", { email: "count-admin@example.test", password });
  const add = async count => {
    for (let i = 0; i < count; i++) {
      const row = await repos.opportunityRepository.create({ title: "Counted", description: "Counted", skills: ["React"],
        requirements: [], duration: "1 month", deadline: "2099-01-01", major: "CS", city: "Gaza", companyId: company.user.id });
      await repos.applicationRepository.create({ studentId: student.user.id, opportunityId: row.id, match: 0 });
    }
  };
  const requests = [
    ["/opportunities?limit=100"], ["/opportunities?limit=100&sort=match", student], ["/opportunities/mine", company],
    ["/dashboard/stats", student], ["/dashboard/stats", company], ["/dashboard/stats", admin],
    ["/applications/my", student], ["/applications", company], ["/applications", admin],
    ["/admin/opportunities", admin], ["/admin/users", admin]
  ];
  const measure = async () => {
    const counts = [];
    for (const [path, account] of requests) {
      calls = 0;
      const res = await fetch(base + path, { headers: account ? { Authorization: "Bearer " + account.token } : {} });
      assert.equal(res.status, 200, path);
      await res.json();
      counts.push(path + " " + calls);
    }
    return counts;
  };
  await add(2);
  const few = await measure();
  await add(10);
  assert.deepEqual(await measure(), few);
});
test("Map failure returns controlled 503 (mock)", async () => {
  const maps = new MapService({fetchImpl: async()=>({ok:false,status:503})});
  await assert.rejects(maps.locate("Gaza"),e=>e.status===503);
});
