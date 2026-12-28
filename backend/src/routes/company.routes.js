const express = require("express");
const validate = require("../middleware/validate.middleware");

const {
  companyProfileSchema
} = require("../validators/company.validator");

function createCompanyRoutes(controller, authMiddleware) {
  const router = express.Router();

  router.use(
    "/companies",
    authMiddleware.authenticate,
    authMiddleware.authorize("company")
  );

  router.get("/companies/me", controller.getProfile);

  router.put(
    "/companies/me",
    validate(companyProfileSchema),
    controller.updateProfile
  );

  return router;
}

module.exports = createCompanyRoutes;