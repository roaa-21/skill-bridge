const { z } = require("zod");

const companyProfileSchema = z.object({
  name: z.string().trim().min(2).max(160),

  description: z.string().trim().max(2000).default(""),

  city: z.string().trim().max(100).default(""),

  website: z.string()
    .url()
    .max(1000)
    .refine(
      value => /^https?:\/\//i.test(value),
      "Invalid website URL"
    )
    .or(z.literal(""))
    .default("")
});

module.exports = { companyProfileSchema };