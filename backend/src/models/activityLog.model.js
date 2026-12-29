const { Schema, model } = require("mongoose");

const activityLogSchema = new Schema({
  userId: { type: Number, required: true },
  action: { type: String, required: true },
  details: { type: Schema.Types.Mixed, default: () => ({}) },
  createdAt: { type: Date, default: Date.now }
});

activityLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = model("ActivityLog", activityLogSchema);
