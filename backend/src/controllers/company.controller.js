function createCompanyController(companyService) {
  async function getProfile(req, res, next) {
    try {
      const profile = await companyService.getProfile(req.user.id);
      res.status(200).json(profile);
    } catch (error) {
      next(error);
    }
  }

  async function updateProfile(req, res, next) {
    try {
      const profile = await companyService.updateProfile(
        req.user.id,
        req.validatedBody
      );

      res.status(200).json(profile);
    } catch (error) {
      next(error);
    }
  }

  return { getProfile, updateProfile };
}

module.exports = createCompanyController;