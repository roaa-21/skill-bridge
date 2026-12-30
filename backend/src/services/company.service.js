class CompanyService {
  constructor(userRepository) {
    Object.assign(this, { userRepository });
  }

  formatProfile(user) {
    return {
      name: user.organization,
      description: user.description || "",
      city: user.city || "",
      website: user.website || "",
      status: user.status
    };
  }

  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw Object.assign(new Error("Company not found"), {
        status: 404
      });
    }

    return this.formatProfile(user);
  }

  async updateProfile(userId, data) {
    const user = await this.userRepository.updateById(userId, {
      organization: data.name,
      description: data.description,
      city: data.city,
      website: data.website
    });

    if (!user) {
      throw Object.assign(new Error("Company not found"), {
        status: 404
      });
    }

    return this.formatProfile(user);
  }
}
module.exports = CompanyService;
