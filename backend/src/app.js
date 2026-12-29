const express = require("express");
const cors = require("cors");
const { createHmac, randomBytes } = require("crypto");

// Repositories
const userRepository = require("./repositories/user.repository");
const skillRepository = require("./repositories/skill.repository");
const opportunityRepository = require("./repositories/opportunity.repository");
const applicationRepository = require("./repositories/application.repository");
const notificationRepository = require("./repositories/notification.repository");
const eventRepository = require("./repositories/application-event.repository");

// Services
const createAuthService = require("./services/auth.service");
const createStudentService = require("./services/student.service");
const createCompanyService = require("./services/company.service");
const createOpportunityService = require("./services/opportunity.service");
const createApplicationService = require("./services/application.service");
const createNotificationService = require("./services/notification.service");
const createDashboardService = require("./services/dashboard.service");
const createAdminService = require("./services/admin.service");
const createEmailService = require("./services/email.service");

// Controllers
const createAuthController = require("./controllers/auth.controller");
const createStudentController = require("./controllers/student.controller");
const createCompanyController = require("./controllers/company.controller");
const createOpportunityController = require("./controllers/opportunity.controller");
const createApplicationController = require("./controllers/application.controller");
const createNotificationController = require("./controllers/notification.controller");
const createDashboardController = require("./controllers/dashboard.controller");
const createAdminController = require("./controllers/admin.controller");

// Middleware
const createAuthMiddleware = require("./middleware/auth.middleware");
const errorHandler = require("./middleware/error.middleware");

// Routes
const createAuthRoutes = require("./routes/auth.routes");
const createStudentRoutes = require("./routes/student.routes");
const createCompanyRoutes = require("./routes/company.routes");
const createOpportunityRoutes = require("./routes/opportunity.routes");
const createApplicationRoutes = require("./routes/application.routes");
const createNotificationRoutes = require("./routes/notification.routes");
const createDashboardRoutes = require("./routes/dashboard.routes");
const createAdminRoutes = require("./routes/admin.routes");

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || ["http://localhost:5173", "http://127.0.0.1:5173"]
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

// Approval was an open contract decision; pending publishing is allowed by default.
const requireApproval = process.env.REQUIRE_COMPANY_APPROVAL === "true";

// Opportunities
const opportunityService = createOpportunityService(
  opportunityRepository,
  userRepository,
  skillRepository,
  applicationRepository,
  requireApproval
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

// Applications and notifications
const emailService = createEmailService({
  apiKey: process.env.RESEND_API_KEY,
  from: process.env.EMAIL_FROM
});

const applicationService = createApplicationService({
  applicationRepository, opportunityRepository, userRepository, skillRepository,
  notificationRepository, eventRepository, emailService, requireApproval
});
app.use("/api", createApplicationRoutes(
  createApplicationController(applicationService), authMiddleware
));

const notificationService = createNotificationService(notificationRepository);
app.use("/api", createNotificationRoutes(
  createNotificationController(notificationService), authMiddleware
));

// Dashboard
const dashboardService = createDashboardService({
  userRepository, opportunityRepository, applicationRepository, skillRepository, requireApproval
});
app.use("/api", createDashboardRoutes(
  createDashboardController(dashboardService), authMiddleware
));

// Admin
const adminService = createAdminService(userRepository, opportunityRepository);
app.use("/api", createAdminRoutes(createAdminController(adminService), authMiddleware));

// Not Found
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Error Handling
app.use(errorHandler);

module.exports = app;