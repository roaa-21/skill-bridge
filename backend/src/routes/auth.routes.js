const express = require("express");
const validate = require("../middleware/validate.middleware");

const {
    registerSchema,
    loginSchema
} = require("../validators/auth.validator");

function createAuthRoutes(controller, middleware) {
    const router = express.Router();

    router.post("/register", validate(registerSchema), controller.register);

    router.post("/login", validate(loginSchema), controller.login);

    router.get("/me", middleware.authenticate, controller.me);

    return router;
}

module.exports = createAuthRoutes;