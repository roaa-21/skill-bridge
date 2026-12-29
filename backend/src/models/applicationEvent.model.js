const { Schema, model } = require("mongoose");
const schema = new Schema({
  applicationId: { type: Number, required: true, index: true },
  opportunityId: { type: Number, required: true },
  actorId: { type: Number, required: true },
  type: { type: String, required: true },
  status: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = model("ApplicationEvent", schema);
