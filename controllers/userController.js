const { listUserRegistrations } = require("../models/registrationModel");

async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await listUserRegistrations(req.user.id);
    res.json({ data: registrations });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyRegistrations
};
