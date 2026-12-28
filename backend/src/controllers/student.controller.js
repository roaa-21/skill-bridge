function createStudentController(studentService) {

    const handle = handler => (req, res, next) => {
        Promise.resolve()
            .then(() => handler(req, res))
            .catch(next);
    };

    const getProfile = handle(async (req, res) => {
        const result = await studentService.getProfile(req.user.id);
        res.status(200).json(result);
    });

    const updateProfile = handle(async (req, res) => {
        const result = await studentService.updateProfile(
            req.user.id,
            req.validatedBody
        );

        res.status(200).json(result);
    });

    const getSkills = handle(async (req, res) => {
        const result = await studentService.getSkills(req.user.id);
        res.status(200).json(result);
    });

    const addSkill = handle(async (req, res) => {
        const result = await studentService.addSkill(
            req.user.id,
            req.validatedBody.name
        );

        res.status(201).json(result);
    });

    const removeSkill = handle(async (req, res) => {
        await studentService.removeSkill(
            req.user.id,
            req.params.skillId
        );

        res.status(204).end();
    });

    const getAllSkills = handle(async (req, res) => {
        const result = await studentService.getAllSkills();
        res.status(200).json(result);
    });

    return {
        getProfile,
        updateProfile,
        getSkills,
        addSkill,
        removeSkill,
        getAllSkills
    };
}

module.exports = createStudentController;