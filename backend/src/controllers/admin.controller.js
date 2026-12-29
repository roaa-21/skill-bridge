function createAdminController(service) {
  const handle = handler => (req, res, next) =>
    Promise.resolve().then(() => handler(req, res)).catch(next);
  return {
    getCompanies: handle(async (req, res) => res.json(await service.getCompanies(req.query))),
    setCompanyStatus: handle(async (req, res) =>
      res.json(await service.setCompanyStatus(req.params.id, req.validatedBody.status))),
    getUsers: handle(async (req, res) => res.json(await service.getUsers(req.query))),
    setActive: handle(async (req, res) =>
      res.json(await service.setActive(req.params.id, req.validatedBody.active))),
    getOpportunities: handle(async (req, res) => res.json(await service.getOpportunities())),
    deleteOpportunity: handle(async (req, res) => res.json(await service.deleteOpportunity(req.params.id)))
  };
}
module.exports = createAdminController;
