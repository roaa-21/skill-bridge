class StudentService {
  constructor(userRepository, skillRepository) {
    Object.assign(this, { userRepository, skillRepository });
  }

    error(message, status) {
        return Object.assign(new Error(message), { status });
    }

    formatProfile(user) {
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

    async getProfile(id) {
        const user = await this.userRepository.findById(id);

        if (!user) {
            throw this.error("Student not found", 404);
        }

        return this.formatProfile(user);
    }

    async updateProfile(id, data) {
        const user = await this.userRepository.updateById(id, {
            name: data.name,
            organization: data.university,
            major: data.major,
            bio: data.bio,
            portfolio: data.portfolio
        });

        if (!user) {
            throw this.error("Student not found", 404);
        }

        return this.formatProfile(user);
    }

    async getSkills(id) {
        return this.skillRepository.getStudentSkills(id);
    }

    async addSkill(id, name) {
        const skill = await this.skillRepository.addStudentSkill(id, name);

        if (!skill) {
            throw this.error("Skill already exists", 409);
        }

        return skill;
    }

    async removeSkill(id, skillId) {
        if (!/^\d+$/.test(String(skillId)) ||
            !Number.isSafeInteger(Number(skillId)) ||
            Number(skillId) < 1) {
            throw this.error("Invalid skill ID", 400);
        }

        const removed = await this.skillRepository.removeStudentSkill(id, skillId);

        if (!removed) {
            throw this.error("Skill not found", 404);
        }
    }

    async getAllSkills() {
        return this.skillRepository.getAll();
    }
}
module.exports = StudentService;
