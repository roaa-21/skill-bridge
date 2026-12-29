function createApplicationController(service) {
  const handle = handler => (req, res, next) =>
    Promise.resolve().then(() => handler(req, res)).catch(next);
  return {
    create: handle(async (req, res) =>
      res.status(201).json(await service.create(req.user, req.validatedBody))),
    getMy: handle(async (req, res) =>
      res.json(await service.getMy(req.user.id))),
    getAll: handle(async (req, res) =>
      res.json(await service.getAll(req.query, req.user))),
    bulkUpdateStatus: handle(async (req, res) =>
      res.json(await service.bulkUpdateStatus(req.validatedBody.ids, req.user, req.validatedBody.status))),
    updateStatus: handle(async (req, res) =>
      res.json(await service.updateStatus(req.params.id, req.user, req.validatedBody.status)))
  };
}
module.exports = createApplicationController;
