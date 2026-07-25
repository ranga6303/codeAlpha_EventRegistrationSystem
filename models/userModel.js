const { run, get } = require("../config/db");

async function createUser({ name, email, passwordHash, role = "user" }) {
  const result = await run(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    [name, email.toLowerCase(), passwordHash, role]
  );
  return findUserById(result.id);
}

function findUserByEmail(email) {
  return get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
}

function findUserById(id) {
  return get(
    "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
    [id]
  );
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};
