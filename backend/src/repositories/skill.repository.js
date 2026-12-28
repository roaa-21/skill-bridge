const skills = new Map();
const studentSkills = new Map();

let nextId = 1;

function getOrCreateSkill(name) {
    const normalizedName = name.trim().toLowerCase();

    for (const skill of skills.values()) {
        if (skill.name.toLowerCase() === normalizedName) {
            return skill;
        }
    }

    const skill = {
        id: nextId++,
        name: name.trim()
    };

    skills.set(skill.id, skill);

    return skill;
}

async function getAll() {
    return [...skills.values()];
}

async function getStudentSkills(studentId) {
    const ids = studentSkills.get(Number(studentId)) || new Set();

    return [...ids].map(id => skills.get(id));
}

async function addStudentSkill(studentId, name) {
    const skill = getOrCreateSkill(name);
    const id = Number(studentId);

    if (!studentSkills.has(id)) {
        studentSkills.set(id, new Set());
    }

    const ids = studentSkills.get(id);

    if (ids.has(skill.id)) {
        return null;
    }

    ids.add(skill.id);

    return skill;
}

async function removeStudentSkill(studentId, skillId) {
    const ids = studentSkills.get(Number(studentId));

    return ids ? ids.delete(Number(skillId)) : false;
}

// Temporary sample skills for development.
[
    "HTML", "CSS", "JavaScript",
    "React", "Node.js", "Python", "SQL"
].forEach(getOrCreateSkill);

module.exports = {
    getOrCreateSkill,
    getAll,
    getStudentSkills,
    addStudentSkill,
    removeStudentSkill
};