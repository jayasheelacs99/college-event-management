const express = require("express");
const router = express.Router();

// ✅ IMPORT EVENT MODEL (NECESSARY)
const Event = require("../models/Event");

const {
  createEvent,
  updateEvent,
  deleteEvent,
  getEvents,
  getEventById
} = require("../controllers/eventController");

const adminAuth = require("../middleware/adminAuth");

// ============================
// CREATE EVENT (Admin only)
// ============================
router.post("/create", adminAuth, createEvent);

// ============================
// GET ALL EVENTS
// ============================
router.get("/", getEvents);

// ============================
// GET TOTAL EVENTS COUNT
// (MUST BE BEFORE :id)
// ============================
router.get("/count", async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    res.json({ total: totalEvents });
  } catch (error) {
    res.status(500).json({ msg: "Error fetching event count" });
  }
});
router.get("/upcoming", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = await Event.find();

    const upcomingEvents = events
  .map(ev => {
    const eventDate = new Date(ev.date);

    let status = "Upcoming";

    if (eventDate.toDateString() === today.toDateString()) {
      status = "Open";
    } else if (eventDate < today) {
      status = "Closed";
    }

    return {
      ...ev._doc,
      status
    };
  })
  .filter(ev => ev.status !== "Closed"); // only show upcoming & open

res.json(upcomingEvents);

  } catch (error) {
    res.status(500).json({ msg: "Error fetching upcoming events" });
  }
});



// ============================
// GET EVENT BY ID
// ============================
router.get("/:id", getEventById);

// ============================
// UPDATE EVENT (Admin only)
// ============================
router.put("/update/:id", adminAuth, updateEvent);

// ============================
// DELETE EVENT (Admin only)
// ============================
router.delete("/delete/:id", adminAuth, deleteEvent);

module.exports = router;

