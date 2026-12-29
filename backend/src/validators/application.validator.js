const { z } = require("zod");

const createApplicationSchema = z.object({
  opportunityId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER)
});
const updateApplicationStatusSchema = z.object({
  status: z.enum(["accepted", "rejected"])
});
const bulkStatusSchema = z.object({
  ids: z.array(z.number().int().positive().max(2147483647)).min(1).max(50)
    .refine(ids => new Set(ids).size === ids.length, "Duplicate IDs"),
  status: z.enum(["accepted", "rejected"])
});
module.exports = { bulkStatusSchema, createApplicationSchema, updateApplicationStatusSchema };
