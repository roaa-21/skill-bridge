function normalizeSkill(skill) {
  return skill.trim().toLowerCase();
}

function calculateMatch(requiredSkills = [], studentSkills = []) {
  const studentSkillSet = new Set(
    studentSkills.map(normalizeSkill)
  );

  const uniqueRequiredSkills = [
    ...new Map(
      requiredSkills.map(skill => [
        normalizeSkill(skill),
        skill
      ])
    ).values()
  ];

  const matched = [];
  const missing = [];

  for (const skill of uniqueRequiredSkills) {
    if (studentSkillSet.has(normalizeSkill(skill))) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  const percent = uniqueRequiredSkills.length === 0
    ? 0
    : Math.round(
        (matched.length / uniqueRequiredSkills.length) * 100
      );

  return {
    percent,
    matched,
    missing
  };
}

class MatchingService {
  calculateMatch(requiredSkills, studentSkills) { return calculateMatch(requiredSkills, studentSkills); }
}
module.exports = { MatchingService, calculateMatch };