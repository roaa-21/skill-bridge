function canPublish(user, requireApproval = false) {
  if (!user?.active) return false;
  if (user.role === "admin") return true;
  return user.role === "company" && user.status !== "rejected" &&
    (!requireApproval || user.status === "approved");
}

function isAvailable(opportunity, owner, requireApproval = false) {
  return opportunity.status === "open" &&
    opportunity.deadline >= new Date().toISOString().slice(0, 10) &&
    canPublish(owner, requireApproval);
}
module.exports = { canPublish, isAvailable };
