const jwt = require("jsonwebtoken");

function createAuthMiddleware(userRepository, jwtSecret) {

    async function authenticate(req, res, next) {
        const header = req.headers.authorization || "";
        const [scheme, token] = header.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(token, jwtSecret, {
                algorithms: ["HS256"]
            });
        } catch {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        try {
            const user = await userRepository.findAccountById(decoded.sub);

            if (!user || !user.active) {
                return res.status(401).json({
                    message: "Invalid account"
                });
            }

            req.user = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            };

            next();
        } catch (error) {
            next(error);
        }
    }

    function authorize(...roles) {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    message: "Authentication required"
                });
            }

            if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            next();
        };
    }

    return { authenticate, authorize };
}

module.exports = createAuthMiddleware;