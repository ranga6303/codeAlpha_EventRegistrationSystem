const jwt = require("jsonwebtoken");
const { findUserById } = require("../models/userModel");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Authorization token required" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    const user = await findUserById(payload.id);

    if (!user) {
      return res.status(401).json({ message: "Invalid token user" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function requireOrganizer(req, res, next) {
  if (req.user.role !== "organizer") {
    return res.status(403).json({ message: "Organizer access required" });
  }
  next();
}

module.exports = {
  authenticate,
  requireOrganizer
};
