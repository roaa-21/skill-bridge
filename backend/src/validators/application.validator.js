const { z } = require("zod");

const createApplicationSchema = z.object({
  opportunityId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER)
});
const updateApplicationStatusSchema = z.object({
  status: z.enum(["accepted", "rejected"])
});
module.exports = { createApplicationSchema, updateApplicationStatusSchema };
