function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

function positiveId(value, label = "ID") {
  if (!/^[1-9]\d*$/.test(String(value)) ||
      !Number.isSafeInteger(Number(value)) ||
      !["string", "number"].includes(typeof value)) {
    fail("Invalid " + label, 400);
  }
  return Number(value);
}

function pagination(query, defaultLimit = 9) {
  const page = query.page === undefined ? 1 : positiveId(query.page, "page");
  const limit = query.limit === undefined ? defaultLimit : positiveId(query.limit, "limit");
  if (limit > 100) fail("Invalid limit", 400);
  return { page, limit };
}

function optionalEnum(value, allowed, label) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !allowed.includes(value)) fail("Invalid " + label, 400);
  return value;
}

module.exports = { fail, positiveId, pagination, optionalEnum };
