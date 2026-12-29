const { Schema, model } = require("mongoose");

const userPreferenceSchema = new Schema({
  userId: { type: Number, required: true, unique: true },
  theme: { type: String, default: "system" },
  notificationsEnabled: { type: Boolean, default: true },
  defaultSort: { type: String, enum: ["latest", "match"], default: "latest" }
});

module.exports = model("UserPreference", userPreferenceSchema);
