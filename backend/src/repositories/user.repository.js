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
        active: true
    };

    users.push(user);
    return user;
}

module.exports = {
    findByEmail,
    findById,
    create
};