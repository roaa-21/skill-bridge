const express = require("express");
const validate = require("../middleware/validate.middleware");
const { companyStatusSchema, userActiveSchema } = require("../validators/admin.validator");

function createAdminRoutes(controller, auth) {
  const router = express.Router();
  router.use("/admin", auth.authenticate, auth.authorize("admin"));
  router.get("/admin/companies", controller.getCompanies);
  router.patch("/admin/companies/:id/status", validate(companyStatusSchema), controller.setCompanyStatus);
  router.get("/admin/users", controller.getUsers);
  router.patch("/admin/users/:id/active", validate(userActiveSchema), controller.setActive);
  router.get("/admin/opportunities", controller.getOpportunities);
  router.delete("/admin/opportunities/:id", controller.deleteOpportunity);
  return router;
}
module.exports = createAdminRoutes;
