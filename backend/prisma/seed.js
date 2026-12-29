require("dotenv").config({ quiet: true });

const { randomBytes } = require("node:crypto");
const bcrypt = require("bcryptjs");
const { prisma } = require("../src/database");
const { loginSchema } = require("../src/validators/auth.validator");
const UserRepository = require("../src/repositories/user.repository");
const SkillRepository = require("../src/repositories/skill.repository");
const OpportunityRepository = require("../src/repositories/opportunity.repository");

const users = new UserRepository(prisma);
const skills = new SkillRepository(prisma);
const opportunities = new OpportunityRepository(prisma);

const catalog = ["HTML", "CSS", "JavaScript", "React", "Node.js", "Python", "SQL"];

const students = [
  {
    name: "Lina Ali", email: "lina@example.test", university: "Bridge University",
    major: "Computer Science", skills: ["HTML", "CSS", "JavaScript", "React"]
  },
  {
    name: "Omar Nasser", email: "omar@example.test", university: "Hill College",
    major: "Information Systems", skills: ["Python", "SQL"]
  }
];

const companies = [
  { name: "Nour Sami", email: "nour@example.test", organization: "Olive Software" },
  { name: "Rami Adel", email: "rami@example.test", organization: "Atlas Data" }
];

const postings = [
  {
    company: 0, title: "Frontend Intern", city: "Ramallah",
    description: "Build accessible web interfaces with our frontend team.",
    skills: ["HTML", "CSS", "JavaScript", "React"], major: "Computer Science"
  },
  {
    company: 0, title: "Backend Intern", city: "Nablus",
    description: "Build and test APIs for a training platform.",
    skills: ["JavaScript", "Node.js", "SQL"], major: "Computer Science"
  },
  {
    company: 1, title: "Data Analyst Intern", city: "Hebron",
    description: "Prepare datasets and create weekly reports.",
    skills: ["Python", "SQL"], major: "Information Systems"
  }
];

async function ensureAccount(account, password) {
  const existing = await users.findByEmail(account.email);
  if (existing) {
    if (existing.role !== account.role) throw new Error("Seed role conflict");
    return existing;
  }

  // Without a demo password, each demo account gets a private random password.
  const passwordHash = await bcrypt.hash(password || randomBytes(32).toString("hex"), 12);
  return await users.create({ ...account, passwordHash });
}

async function seed() {
  const admin = loginSchema.safeParse({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD
  });
  const demoPassword = process.env.DEMO_PASSWORD;
  const validDemo = !demoPassword || loginSchema.shape.password.safeParse(demoPassword).success;
  if (!process.env.DATABASE_URL || !admin.success || !validDemo) {
    console.error("Check DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD and optional DEMO_PASSWORD.");
    process.exitCode = 1;
    return;
  }

  if ([...students, ...companies].some(person => person.email === admin.data.email)) {
    console.error("ADMIN_EMAIL must differ from the demo emails.");
    process.exitCode = 1;
    return;
  }

  await prisma.skill.createMany({
    data: catalog.map(name => ({ name })),
    skipDuplicates: true
  });

  await ensureAccount({
    name: "Administrator", email: admin.data.email, role: "admin"
  }, admin.data.password);

  for (const student of students) {
    const account = await ensureAccount({
      name: student.name, email: student.email, role: "student",
      organization: student.university
    }, demoPassword);

    if (!account.major) {
      await users.updateStudent(account.id, student);
    }
    for (const name of student.skills) {
      await skills.addStudentSkill(account.id, name);
    }
  }

  const owners = [];
  for (const company of companies) {
    const account = await ensureAccount({ ...company, role: "company" }, demoPassword);
    owners.push(account.id);
  }

  for (const { company, ...posting } of postings) {
    const companyId = owners[company];
    const existing = await prisma.opportunity.findFirst({
      where: { companyId, title: posting.title },
      select: { id: true }
    });
    if (existing) continue;

    const deadline = new Date();
    deadline.setUTCDate(deadline.getUTCDate() + 90);
    await opportunities.create({
      ...posting, companyId,
      deadline: deadline.toISOString().slice(0, 10),
      duration: "3 months",
      requirements: ["Enrolled in a related university program"]
    });
  }

  console.log("Seed complete.");
}

seed()
  .catch(() => {
    console.error("Seed failed. Check PostgreSQL, migrations and seed account roles.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
