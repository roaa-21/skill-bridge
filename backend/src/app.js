const express = require("express");
const cors = require("cors");
const { prisma } = require("./database");
const Notification = require("./models/notification.model");
const ActivityLog = require("./models/activityLog.model");
const UserPreference = require("./models/userPreference.model");

// Repositories
const UserRepository = require("./repositories/user.repository");
const SkillRepository = require("./repositories/skill.repository");
const OpportunityRepository = require("./repositories/opportunity.repository");
const NotificationRepository = require("./repositories/notification.repository");
const ActivityLogRepository = require("./repositories/activityLog.repository");
const UserPreferenceRepository = require("./repositories/userPreference.repository");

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

// PostgreSQL text cannot hold NUL or half of an emoji (a cut string),
// so clean both in incoming JSON.
app.use(express.json({
  reviver: (key, value) =>
    typeof value === "string" ? value.replaceAll("\0", "").toWellFormed() : value
}));

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "Skill Bridge API is running"
  });
});

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters");
}

const userRepository = new UserRepository(prisma);
const skillRepository = new SkillRepository(prisma);
const opportunityRepository = new OpportunityRepository(prisma);

// Available to future handlers without adding any routes.
app.locals.notifications = new NotificationRepository(Notification);
app.locals.activityLogs = new ActivityLogRepository(ActivityLog);
app.locals.userPreferences = new UserPreferenceRepository(UserPreference);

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
