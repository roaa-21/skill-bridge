const express = require("express");
function createDashboardRoutes(controller, auth) {
  const router = express.Router();
  router.get("/dashboard/stats", auth.authenticate,
    auth.authorize("student", "company", "admin"), controller.getStats);
  return router;
}
module.exports = createDashboardRoutes;
