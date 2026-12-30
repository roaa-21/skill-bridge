const express = require("express");
const cors = require("cors");
const { createHmac, randomBytes } = require("crypto");

// Services
const AuthService = require("./services/auth.service");
const StudentService = require("./services/student.service");
const CompanyService = require("./services/company.service");
const OpportunityService = require("./services/opportunity.service");
const ApplicationService = require("./services/application.service");
const NotificationService = require("./services/notification.service");
const DashboardService = require("./services/dashboard.service");
const AdminService = require("./services/admin.service");
const EmailService = require("./services/email.service");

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

const { MatchingService } = require("./services/matching.service");
const PreferencesService = require("./services/preferences.service");
const MapService = require("./services/map.service");
const createExtraRoutes = require("./routes/extras.routes");
const requestLogger = require("./middleware/logging.middleware");

function createApp(repositories, { env = process.env, persistent = false, email, map } = {}) {
  const { userRepository, skillRepository, opportunityRepository, applicationRepository,
    notificationRepository, eventRepository, preferenceRepository, activityLogRepository } = repositories;
  const app = express();
  app.use(requestLogger(activityLogRepository, { silent: env.NODE_ENV === "test" }));


  // CORS_ORIGIN can hold several addresses separated by commas.
  const allowedOrigins = (env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",").map(origin => origin.trim().replace(/\/+$/, "")).filter(Boolean);
  app.use(cors({ origin: allowedOrigins }));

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

  // Environment Configuration
  if (env.NODE_ENV === "production" && !persistent) {
    throw new Error("Persistent database is required");
  }

  const secret = env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("Invalid JWT secret");
  }

  const jwtSecret = persistent ? secret : createHmac("sha256", secret)
    .update(randomBytes(32))
    .digest("hex");

  // Authentication
  const authService = new AuthService(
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
  const studentService = new StudentService(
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
  const companyService = new CompanyService(
    userRepository
  );

  const companyController = createCompanyController(
    companyService
  );

  app.use(
    "/api",
    createCompanyRoutes(companyController, authMiddleware)
  );

  // Require approval for persistent deployments unless explicitly configured otherwise.
  const requireApproval = env.REQUIRE_COMPANY_APPROVAL === undefined ? persistent : env.REQUIRE_COMPANY_APPROVAL === "true";
  const matchingService = new MatchingService();

  // Opportunities
  const opportunityService = new OpportunityService(
    opportunityRepository,
    userRepository,
    skillRepository,
    applicationRepository,
    requireApproval, matchingService, preferenceRepository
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
  const emailService = email || new EmailService({
    apiKey: env.RESEND_API_KEY,
    from: env.EMAIL_FROM
  });

  const applicationService = new ApplicationService({
    applicationRepository, opportunityRepository, userRepository, skillRepository,
    notificationRepository, eventRepository, emailService, requireApproval, matchingService, preferenceRepository
  });
  app.use("/api", createApplicationRoutes(
    createApplicationController(applicationService), authMiddleware
  ));

  const notificationService = new NotificationService(notificationRepository);
  app.use("/api", createNotificationRoutes(
    createNotificationController(notificationService), authMiddleware
  ));

  // Dashboard
  const dashboardService = new DashboardService({
    userRepository, opportunityRepository, applicationRepository, skillRepository, requireApproval, matchingService
  });
  app.use("/api", createDashboardRoutes(
    createDashboardController(dashboardService), authMiddleware
  ));

  // Admin
  const adminService = new AdminService(userRepository, opportunityRepository);
  app.use("/api", createAdminRoutes(createAdminController(adminService), authMiddleware));

  // Three preferences and map lookup.
  app.use("/api", createExtraRoutes(new PreferencesService(preferenceRepository),
    map || new MapService(), opportunityService, authMiddleware));

  // Not Found
  app.use((req, res) => {
    res.status(404).json({
      message: "Route not found"
    });
  });

  // Error Handling
  app.use(errorHandler);

  return app;
}
module.exports = createApp;
