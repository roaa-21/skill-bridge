// Extension point: Custom Matching Service (first version = name matching).
// Match % = matched skills / required skills * 100
export function calcMatch(required = [], owned = []) {
  const have = owned.map((s) => s.toLowerCase());
  const matched = required.filter((s) => have.includes(s.toLowerCase()));
  const missing = required.filter((s) => !have.includes(s.toLowerCase()));
  const percent = required.length ? Math.round((matched.length / required.length) * 100) : 0;
  return { percent, matched, missing };
}
