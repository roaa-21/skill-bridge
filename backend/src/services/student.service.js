function createStudentService(userRepository, skillRepository) {

    function error(message, status) {
        return Object.assign(new Error(message), { status });
    }

    function formatProfile(user) {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            university: user.organization,
            major: user.major || "",
            bio: user.bio || "",
            portfolio: user.portfolio || ""
        };
    }

    async function getProfile(id) {
        const user = await userRepository.findById(id);

        if (!user) {
            throw error("Student not found", 404);
        }

        return formatProfile(user);
    }

    async function updateProfile(id, data) {
        const user = await userRepository.updateById(id, {
            name: data.name,
            organization: data.university,
            major: data.major,
            bio: data.bio,
            portfolio: data.portfolio
        });

        if (!user) {
            throw error("Student not found", 404);
        }

        return formatProfile(user);
    }

    async function getSkills(id) {
        return skillRepository.getStudentSkills(id);
    }

    async function addSkill(id, name) {
        const skill = await skillRepository.addStudentSkill(id, name);

        if (!skill) {
            throw error("Skill already exists", 409);
        }

        return skill;
    }

    async function removeSkill(id, skillId) {
        if (!/^\d+$/.test(String(skillId)) ||
            !Number.isSafeInteger(Number(skillId)) ||
            Number(skillId) < 1) {
            throw error("Invalid skill ID", 400);
        }

        const removed = await skillRepository.removeStudentSkill(id, skillId);

        if (!removed) {
            throw error("Skill not found", 404);
        }
    }

    async function getAllSkills() {
        return skillRepository.getAll();
    }

    return {
        getProfile,
        updateProfile,
        getSkills,
        addSkill,
        removeSkill,
        getAllSkills
    };
}

module.exports = createStudentService;