const express = require("express");
const { param } = require("express-validator");
const { cancelMyRegistration } = require("../controllers/registrationController");
const { authenticate } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.delete(
  "/:id",
  authenticate,
  [param("id").isInt({ min: 1 }).withMessage("Registration id must be a positive integer")],
  validateRequest,
  cancelMyRegistration
);

module.exports = router;
