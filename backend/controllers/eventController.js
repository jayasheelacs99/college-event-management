  const Event = require("../models/Event");
const User = require("../models/User");

// ✅ FIXED: Now saves facultyId
exports.createEvent = async (req, res) => {
  try {
    const { title, type, date, venue, description, status, facultyId } = req.body;
    
    // optional: associate createdBy from req.user (set by adminAuth)
    const createdBy = req.user ? req.user._id : null;
    
    const eventData = {
      title,
      type,
      date,
      venue,
      description,
      status: status || "upcoming",
      createdBy
    };
    
    // ✅ Add facultyId if provided
    if (facultyId) {
      eventData.facultyId = facultyId;
    }
    
    const event = await Event.create(eventData);
    
    res.json({ msg: "Event created successfully", event });
  } catch (err) {
    console.error("Error creating event:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const update = { ...req.body, updatedAt: Date.now() };
    
    const event = await Event.findByIdAndUpdate(id, update, { new: true });
    
    if (!event) return res.status(404).json({ msg: "Event not found" });
    
    res.json({ msg: "Event updated", event });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const event = await Event.findByIdAndDelete(id);
    
    if (!event) return res.status(404).json({ msg: "Event not found" });
    
    res.json({ msg: "Event deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1, createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) return res.status(404).json({ msg: "Event not found" });
    
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
