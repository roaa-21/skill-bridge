const express = require("express");
function createNotificationRoutes(controller, auth) {
  const router = express.Router();
  router.get("/notifications", auth.authenticate, controller.getAll);
  router.patch("/notifications/:id/read", auth.authenticate, controller.markAsRead);
  return router;
}
module.exports = createNotificationRoutes;
