const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

class AuthService {
  constructor(userRepository, jwtSecret) {
    if (!jwtSecret || jwtSecret.length < 32) {
        throw new Error("Invalid JWT secret");
    }
    Object.assign(this, { userRepository, jwtSecret });
  }

    publicUser(user) {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
    }

    createToken(user) {
        return jwt.sign(
            { sub: String(user.id) },
            this.jwtSecret,
            { algorithm: "HS256", expiresIn: "1h" }
        );
    }

    async register(data) {

        if (!["student", "company"].includes(data.role)) {
            throw Object.assign(new Error("Invalid role"), {
                status: 400
            });
        }

        const passwordHash = await bcrypt.hash(data.password, 12);

        const user = await this.userRepository.create({
            name: data.name,
            email: data.email,
            role: data.role,
            organization: data.organization,
            passwordHash
        });

        return {
            token: this.createToken(user),
            user: this.publicUser(user)
        };
    }

    async login(data) {
        const user = await this.userRepository.findByEmail(data.email);

        if (!user || !user.active ||
            !(await bcrypt.compare(data.password, user.passwordHash))) {
            throw Object.assign(new Error("Invalid email or password"), {
                status: 401
            });
        }

        return {
            token: this.createToken(user),
            user: this.publicUser(user)
        };
    }
}
module.exports = AuthService;
