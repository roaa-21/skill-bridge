const { z } = require("zod");

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine(value => {
    const date = new Date(value);

    // The year 0000 does not exist in PostgreSQL.
    return !Number.isNaN(date.getTime()) &&
      !value.startsWith("0000") &&
      date.toISOString().slice(0, 10) === value;
  }, "Invalid date");

const opportunitySchema = z.object({
  title: z.string().trim().min(3).max(150),

  description: z.string().trim().min(10).max(5000),

  skills: z.array(
    z.string().trim().min(1).max(80)
  ).max(50),

  requirements: z.array(
    z.string().trim().min(1).max(500)
  ).max(50),

  duration: z.string().trim().min(1).max(100),

  deadline: dateSchema,

  major: z.string().trim().min(2).max(150),

  city: z.string().trim().min(2).max(100)
});

module.exports = { opportunitySchema };