function memoryRepositories() {
  return {
    userRepository: require("./memory/user.repository"),
    skillRepository: require("./memory/skill.repository"),
    opportunityRepository: require("./memory/opportunity.repository"),
    applicationRepository: require("./memory/application.repository"),
    notificationRepository: require("./memory/notification.repository"),
    eventRepository: require("./memory/application-event.repository"),
    ...require("./memory/extras")
  };
}
function persistentRepositories(prisma) {
  return {
    userRepository: new (require("./user.repository"))(prisma),
    skillRepository: new (require("./skill.repository"))(prisma),
    opportunityRepository: new (require("./opportunity.repository"))(prisma),
    applicationRepository: new (require("./application.repository"))(prisma),
    notificationRepository: new (require("./notification.repository"))(require("../models/notification.model")),
    eventRepository: new (require("./application-event.repository"))(require("../models/applicationEvent.model")),
    preferenceRepository: new (require("./userPreference.repository"))(require("../models/userPreference.model")),
    activityLogRepository: new (require("./activityLog.repository"))(require("../models/activityLog.model"))
  };
}
module.exports = { memoryRepositories, persistentRepositories };
