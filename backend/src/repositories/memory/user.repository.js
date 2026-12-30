const users = [];
let nextId = 1;

async function findByEmail(email) {
    return users.find(
        user => user.email === email.toLowerCase()
    ) || null;
}

async function findById(id) {
    return users.find(
        user => user.id === Number(id)
    ) || null;
}

async function create(userData) {
    const email = userData.email.toLowerCase();

    if (users.some(user => user.email === email)) {
        const error = new Error("Email already exists");
        error.code = "EMAIL_EXISTS";
        throw error;
    }

    const user = {
        ...userData,
        email,
        id: nextId++,
        active: true,
        createdAt: new Date().toISOString(),
        ...(userData.role === "company" ? { status: "pending" } : {})
    };

    users.push(user);
    return user;
}

async function updateById(id, data) {
    const user = await findById(id);

    if (!user) return null;

    const fields = [
        "name",
        "organization",
        "major",
        "bio",
        "portfolio",
        "description",
        "city",
        "website"
    ];

    for (const field of fields) {
        if (Object.hasOwn(data, field)) {
            user[field] = data[field];
        }
    }

    return user;
}

async function findAll() {
    return [...users];
}

async function setCompanyStatus(id, status) {
    const user = await findById(id);
    if (!user || user.role !== "company") return null;
    user.status = status;
    return user;
}

async function setActive(id, active) {
    const user = await findById(id);
    if (!user) return null;
    user.active = active;
    return user;
}

module.exports = {
    findByEmail,
    findById,
    findAccountById: findById,
    create,
    updateById,
    findAll,
    setCompanyStatus,
    setActive
};