const { z } = require("zod");

const profileSchema = z.object({
    name: z.string().trim().min(2).max(120),
    university: z.string().trim().min(2).max(160),
    major: z.string().trim().min(2).max(120),
    bio: z.string().trim().max(300).default(""),
    portfolio: z.string().url().max(1000)
        .refine(url => /^https?:\/\//i.test(url))
        .or(z.literal(""))
        .default("")
});

const skillSchema = z.object({
    name: z.string().trim().min(1).max(80)
});

module.exports = {
    profileSchema,
    skillSchema
};