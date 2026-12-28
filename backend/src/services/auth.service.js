const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function createAuthService(userRepository, jwtSecret) {

    if (!jwtSecret || jwtSecret.length < 32) {
        throw new Error("Invalid JWT secret");
    }

    function publicUser(user) {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
    }

    function createToken(user) {
        return jwt.sign(
            { sub: String(user.id) },
            jwtSecret,
            { algorithm: "HS256", expiresIn: "1h" }
        );
    }

    async function register(data) {

        if (!["student", "company"].includes(data.role)) {
            throw Object.assign(new Error("Invalid role"), {
                status: 400
            });
        }

        const passwordHash = await bcrypt.hash(data.password, 12);

        const user = await userRepository.create({
            name: data.name,
            email: data.email,
            role: data.role,
            organization: data.organization,
            passwordHash
        });

        return {
            token: createToken(user),
            user: publicUser(user)
        };
    }

    async function login(data) {
        const user = await userRepository.findByEmail(data.email);

        if (!user || !user.active ||
            !(await bcrypt.compare(data.password, user.passwordHash))) {
            throw Object.assign(new Error("Invalid email or password"), {
                status: 401
            });
        }

        return {
            token: createToken(user),
            user: publicUser(user)
        };
    }

    return { register, login };
}

module.exports = createAuthService;