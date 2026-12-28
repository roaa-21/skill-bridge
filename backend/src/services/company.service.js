function createCompanyService(userRepository) {
  function formatProfile(user) {
    return {
      name: user.organization,
      description: user.description || "",
      city: user.city || "",
      website: user.website || ""
    };
  }

  async function getProfile(userId) {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw Object.assign(new Error("Company not found"), {
        status: 404
      });
    }

    return formatProfile(user);
  }

  async function updateProfile(userId, data) {
    const user = await userRepository.updateById(userId, {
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

    return formatProfile(user);
  }

  return { getProfile, updateProfile };
}

module.exports = createCompanyService;