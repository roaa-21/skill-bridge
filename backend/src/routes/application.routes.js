const express = require("express");
const validate = require("../middleware/validate.middleware");
const { createApplicationSchema, updateApplicationStatusSchema, bulkStatusSchema } = require("../validators/application.validator");

function createApplicationRoutes(controller, auth) {
  const router = express.Router();
  router.use("/applications", auth.authenticate);
  router.post("/applications", auth.authorize("student"), validate(createApplicationSchema), controller.create);
  router.get("/applications/my", auth.authorize("student"), controller.getMy);
  router.get("/applications", auth.authorize("company", "admin"), controller.getAll);
  router.patch("/applications/bulk/status", auth.authorize("company", "admin"), validate(bulkStatusSchema), controller.bulkUpdateStatus);
  router.patch("/applications/:id/status", auth.authorize("company", "admin"),
    validate(updateApplicationStatusSchema), controller.updateStatus);
  return router;
}
module.exports = createApplicationRoutes;
