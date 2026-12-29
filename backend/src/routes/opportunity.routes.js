const express = require("express");
const validate = require("../middleware/validate.middleware");

const {
  opportunitySchema
} = require("../validators/opportunity.validator");

function createOpportunityRoutes(controller, authMiddleware) {
  const router = express.Router();

  function optionalAuth(req, res, next) {
    if (req.headers.authorization === undefined) {
      return next();
    }

    return authMiddleware.authenticate(req, res, next);
  }

  router.get(
    "/opportunities",
    optionalAuth,
    controller.getAll
  );

  router.get(
    "/opportunities/mine",
    authMiddleware.authenticate,
    authMiddleware.authorize("company"),
    controller.getMine
  );

  router.get(
    "/opportunities/:id",
    optionalAuth,
    controller.getById
  );

  router.post(
    "/opportunities",
    authMiddleware.authenticate,
    authMiddleware.authorize("company", "admin"),
    validate(opportunitySchema),
    controller.create
  );

  router.put(
    "/opportunities/:id",
    authMiddleware.authenticate,
    authMiddleware.authorize("company", "admin"),
    validate(opportunitySchema),
    controller.update
  );

  router.patch(
    "/opportunities/:id/close",
    authMiddleware.authenticate,
    authMiddleware.authorize("company", "admin"),
    controller.close
  );

  router.delete("/opportunities/:id", authMiddleware.authenticate,
    authMiddleware.authorize("company", "admin"), controller.deleteOpportunity);
  return router;
}

module.exports = createOpportunityRoutes;