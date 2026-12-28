function createAuthController(authService) {

    async function register(req, res, next) {
        try {
            const result = await authService.register(req.validatedBody);
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    async function login(req, res, next) {
        try {
            const result = await authService.login(req.validatedBody);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    function me(req, res) {
        res.status(200).json(req.user);
    }

    return { register, login, me };
}

module.exports = createAuthController;