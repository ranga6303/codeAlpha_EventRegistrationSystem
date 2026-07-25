const { run, get, all } = require("../config/db");

function findRegistration(userId, eventId) {
  return get(
    "SELECT * FROM registrations WHERE user_id = ? AND event_id = ?",
    [userId, eventId]
  );
}

function findRegistrationById(id) {
  return get("SELECT * FROM registrations WHERE id = ?", [id]);
}

async function createRegistration(userId, eventId) {
  const result = await run(
    "INSERT INTO registrations (user_id, event_id, status) VALUES (?, ?, 'registered')",
    [userId, eventId]
  );
  return findRegistrationById(result.id);
}

async function reactivateRegistration(id) {
  await run(
    "UPDATE registrations SET status = 'registered', registered_at = CURRENT_TIMESTAMP WHERE id = ?",
    [id]
  );
  return findRegistrationById(id);
}

function countActiveRegistrations(eventId) {
  return get(
    "SELECT COUNT(*) AS count FROM registrations WHERE event_id = ? AND status = 'registered'",
    [eventId]
  );
}

function listUserRegistrations(userId) {
  return all(
    `
      SELECT
        r.id,
        r.status,
        r.registered_at,
        e.id AS event_id,
        e.title,
        e.description,
        e.date,
        e.location,
        e.capacity
      FROM registrations r
      JOIN events e ON e.id = r.event_id
      WHERE r.user_id = ?
      ORDER BY datetime(r.registered_at) DESC
    `,
    [userId]
  );
}

async function cancelRegistration(id) {
  await run("UPDATE registrations SET status = 'cancelled' WHERE id = ?", [id]);
  return findRegistrationById(id);
}

module.exports = {
  findRegistration,
  findRegistrationById,
  createRegistration,
  reactivateRegistration,
  countActiveRegistrations,
  listUserRegistrations,
  cancelRegistration
};
