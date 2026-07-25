const { run, get, all } = require("../config/db");

async function createEvent({ title, description, date, location, capacity }) {
  const result = await run(
    "INSERT INTO events (title, description, date, location, capacity) VALUES (?, ?, ?, ?, ?)",
    [title, description, date, location, capacity]
  );
  return findEventById(result.id);
}

function listEvents({ limit, offset, fromDate, toDate }) {
  const filters = [];
  const params = [];

  if (fromDate) {
    filters.push("date >= ?");
    params.push(fromDate);
  }

  if (toDate) {
    filters.push("date <= ?");
    params.push(toDate);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  params.push(limit, offset);

  return all(
    `
      SELECT
        e.*,
        COUNT(CASE WHEN r.status = 'registered' THEN 1 END) AS registration_count
      FROM events e
      LEFT JOIN registrations r ON r.event_id = e.id
      ${whereClause}
      GROUP BY e.id
      ORDER BY datetime(e.date) ASC
      LIMIT ? OFFSET ?
    `,
    params
  );
}

function findEventById(id) {
  return get(
    `
      SELECT
        e.*,
        COUNT(CASE WHEN r.status = 'registered' THEN 1 END) AS registration_count
      FROM events e
      LEFT JOIN registrations r ON r.event_id = e.id
      WHERE e.id = ?
      GROUP BY e.id
    `,
    [id]
  );
}

module.exports = {
  createEvent,
  listEvents,
  findEventById
};
