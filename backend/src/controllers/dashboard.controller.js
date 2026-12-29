function createDashboardController(service) {
  async function getStats(req, res, next) {
    try { res.json(await service.getStats(req.user)); }
    catch (error) { next(error); }
  }
  return { getStats };
}
module.exports = createDashboardController;
