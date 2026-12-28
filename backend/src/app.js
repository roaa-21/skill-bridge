const express = require("express");
const cors = require("cors");
const { createHmac, randomBytes } = require("crypto");

const userRepository = require("./repositories/user.repository");
const skillRepository = require("./repositories/skill.repository");

const createAuthService = require("./services/auth.service");
const createStudentService = require("./services/student.service");

const createAuthController = require("./controllers/auth.controller");
const createStudentController = require("./controllers/student.controller");

const createAuthMiddleware = require("./middleware/auth.middleware");
const errorHandler = require("./middleware/error.middleware");

const createAuthRoutes = require("./routes/auth.routes");
const createStudentRoutes = require("./routes/student.routes");

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "Skill Bridge API is running"
    });
});

if (process.env.NODE_ENV === "production") {
    throw new Error("Persistent database is required");
}

const secret = process.env.JWT_SECRET;

if (!secret || secret.length < 32) {
    throw new Error("Invalid JWT secret");
}

const jwtSecret = createHmac("sha256", secret)
    .update(randomBytes(32))
    .digest("hex");

// Authentication module
const authService = createAuthService(userRepository, jwtSecret);

const authController = createAuthController(authService);

const authMiddleware = createAuthMiddleware(userRepository, jwtSecret);

app.use("/api/auth", createAuthRoutes(authController, authMiddleware));

// Student module
const studentService = createStudentService(
    userRepository,
    skillRepository
);

const studentController = createStudentController(studentService);

app.use("/api", createStudentRoutes(
    studentController,
    authMiddleware
));

// Error handling
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

app.use(errorHandler);

module.exports = app;0