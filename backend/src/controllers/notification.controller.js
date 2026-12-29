function createNotificationController(service) {
  const handle = handler => (req, res, next) =>
    Promise.resolve().then(() => handler(req, res)).catch(next);
  return {
    getAll: handle(async (req, res) => res.json(await service.getAll(req.user.id))),
    markAsRead: handle(async (req, res) =>
      res.json(await service.markAsRead(req.params.id, req.user.id)))
  };
}
module.exports = createNotificationController;
