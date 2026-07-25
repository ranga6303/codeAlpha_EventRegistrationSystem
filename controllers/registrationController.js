const {
  findRegistrationById,
  cancelRegistration
} = require("../models/registrationModel");

async function cancelMyRegistration(req, res, next) {
  try {
    const registration = await findRegistrationById(req.params.id);

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    if (registration.user_id !== req.user.id) {
      return res.status(403).json({ message: "You can cancel only your own registration" });
    }

    if (registration.status === "cancelled") {
      return res.status(400).json({ message: "Registration is already cancelled" });
    }

    const cancelledRegistration = await cancelRegistration(registration.id);

    res.json({
      message: "Registration cancelled successfully",
      registration: cancelledRegistration
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  cancelMyRegistration
};
