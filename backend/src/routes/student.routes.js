const express = require("express");
const validate = require("../middleware/validate.middleware");

const {
    profileSchema,
    skillSchema
} = require("../validators/student.validator");

function createStudentRoutes(controller, middleware) {
    const router = express.Router();

    router.get("/skills", controller.getAllSkills);

    router.use(
        "/students",
        middleware.authenticate,
        middleware.authorize("student")
    );

    router.get("/students/me", controller.getProfile);

    router.put(
        "/students/me",
        validate(profileSchema),
        controller.updateProfile
    );

    router.get("/students/me/skills", controller.getSkills);

    router.post(
        "/students/me/skills",
        validate(skillSchema),
        controller.addSkill
    );

    router.delete(
        "/students/me/skills/:skillId",
        controller.removeSkill
    );

    return router;
}

module.exports = createStudentRoutes;