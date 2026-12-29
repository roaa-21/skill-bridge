const { Schema, model } = require("mongoose");

const notificationSchema = new Schema({
  userId: { type: Number, required: true },
  type: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  data: { type: Schema.Types.Mixed, default: () => ({}) },
  createdAt: { type: Date, default: Date.now }
});

notificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = model("Notification", notificationSchema);
