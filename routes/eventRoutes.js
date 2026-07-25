const express = require("express");
const { body, param, query } = require("express-validator");
const {
  getEvents,
  getEvent,
  addEvent,
  registerForEvent
} = require("../controllers/eventController");
const { authenticate, requireOrganizer } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
    query("fromDate").optional().isISO8601().withMessage("fromDate must be a valid ISO date"),
    query("toDate").optional().isISO8601().withMessage("toDate must be a valid ISO date")
  ],
  validateRequest,
  getEvents
);

router.get(
  "/:id",
  [param("id").isInt({ min: 1 }).withMessage("Event id must be a positive integer")],
  validateRequest,
  getEvent
);

router.post(
  "/",
  authenticate,
  requireOrganizer,
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
    body("date").isISO8601().withMessage("Date must be a valid ISO date"),
    body("location").trim().notEmpty().withMessage("Location is required"),
    body("capacity").isInt({ min: 1 }).withMessage("Capacity must be at least 1")
  ],
  validateRequest,
  addEvent
);

router.post(
  "/:id/register",
  authenticate,
  [param("id").isInt({ min: 1 }).withMessage("Event id must be a positive integer")],
  validateRequest,
  registerForEvent
);

module.exports = router;
