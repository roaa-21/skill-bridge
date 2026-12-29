const { z } = require("zod");

const companyStatusSchema = z.object({ status: z.enum(["approved", "rejected"]) });
const userActiveSchema = z.object({ active: z.boolean() });
module.exports = { companyStatusSchema, userActiveSchema };
