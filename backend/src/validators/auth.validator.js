const { z } = require("zod");

const passwordSchema = z.string()
    .min(6, "Password must be at least 6 characters")
    .refine(
        password => Buffer.byteLength(password, "utf8") <= 72,
        "Password is too long"
    );

const registerSchema = z.object({
    role: z.enum(["student", "company"]),
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(254).toLowerCase(),
    organization: z.string().trim().min(2).max(160),
    password: passwordSchema
});

const loginSchema = z.object({
    email: z.string().trim().email().max(254).toLowerCase(),
    password: passwordSchema
});

module.exports = {
    registerSchema,
    loginSchema
};