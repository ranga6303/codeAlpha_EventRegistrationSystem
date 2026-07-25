const express = require("express");
const { getMyRegistrations } = require("../controllers/userController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me/registrations", authenticate, getMyRegistrations);

module.exports = router;
