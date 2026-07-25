const { createEvent, listEvents, findEventById } = require("../models/eventModel");
const {
  findRegistration,
  createRegistration,
  reactivateRegistration,
  countActiveRegistrations
} = require("../models/registrationModel");

async function getEvents(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const events = await listEvents({
      limit,
      offset,
      fromDate: req.query.fromDate,
      toDate: req.query.toDate
    });

    res.json({
      page,
      limit,
      data: events
    });
  } catch (error) {
    next(error);
  }
}

async function getEvent(req, res, next) {
  try {
    const event = await findEventById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      ...event,
      available_slots: event.capacity - event.registration_count
    });
  } catch (error) {
    next(error);
  }
}

async function addEvent(req, res, next) {
  try {
    const event = await createEvent(req.body);
    res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (error) {
    next(error);
  }
}

async function registerForEvent(req, res, next) {
  try {
    const event = await findEventById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const existingRegistration = await findRegistration(req.user.id, event.id);

    if (existingRegistration?.status === "registered") {
      return res.status(409).json({ message: "You are already registered for this event" });
    }

    const { count } = await countActiveRegistrations(event.id);

    if (count >= event.capacity) {
      return res.status(400).json({ message: "Event is full" });
    }

    const registration = existingRegistration
      ? await reactivateRegistration(existingRegistration.id)
      : await createRegistration(req.user.id, event.id);

    res.status(201).json({
      message: "Registered for event successfully",
      registration
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getEvents,
  getEvent,
  addEvent,
  registerForEvent
};
