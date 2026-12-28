const express = require("express");
const cors = require("cors");
const { createHmac, randomBytes } = require("crypto");

// Repositories
const userRepository = require("./repositories/user.repository");
const skillRepository = require("./repositories/skill.repository");
const opportunityRepository = require("./repositories/opportunity.repository");

// Services
const createAuthService = require("./services/auth.service");
const createStudentService = require("./services/student.service");
const createCompanyService = require("./services/company.service");
const createOpportunityService = require("./services/opportunity.service");

// Controllers
const createAuthController = require("./controllers/auth.controller");
const createStudentController = require("./controllers/student.controller");
const createCompanyController = require("./controllers/company.controller");
const createOpportunityController = require("./controllers/opportunity.controller");

// Middleware
const createAuthMiddleware = require("./middleware/auth.middleware");
const errorHandler = require("./middleware/error.middleware");

// Routes
const createAuthRoutes = require("./routes/auth.routes");
const createStudentRoutes = require("./routes/student.routes");
const createCompanyRoutes = require("./routes/company.routes");
const createOpportunityRoutes = require("./routes/opportunity.routes");

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "Skill Bridge API is running"
  });
});

// Environment Configuration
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

// Authentication
const authService = createAuthService(
  userRepository,
  jwtSecret
);

const authController = createAuthController(authService);

const authMiddleware = createAuthMiddleware(
  userRepository,
  jwtSecret
);

app.use(
  "/api/auth",
  createAuthRoutes(authController, authMiddleware)
);

// Student
const studentService = createStudentService(
  userRepository,
  skillRepository
);

const studentController = createStudentController(
  studentService
);

app.use(
  "/api",
  createStudentRoutes(studentController, authMiddleware)
);

// Company
const companyService = createCompanyService(
  userRepository
);

const companyController = createCompanyController(
  companyService
);

app.use(
  "/api",
  createCompanyRoutes(companyController, authMiddleware)
);

// Opportunities
const opportunityService = createOpportunityService(
  opportunityRepository,
  userRepository,
  skillRepository
);

const opportunityController = createOpportunityController(
  opportunityService
);

app.use(
  "/api",
  createOpportunityRoutes(
    opportunityController,
    authMiddleware
  )
);

// Not Found
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Error Handling
app.use(errorHandler);

module.exports = app;