const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const Registration = require("../models/Registration");

// GET FACULTY OVERVIEW STATS
router.get("/overview/:facultyId", async (req, res) => {
  try {
    const { facultyId } = req.params;
    
    // Get all events assigned to this faculty
    const events = await Event.find({ facultyId });
    const totalEvents = events.length;
    
    // Get all event IDs
    const eventIds = events.map(e => e._id);
    
    // Count total participants across all events
    const totalParticipants = await Registration.countDocuments({
      eventId: { $in: eventIds }
    });
    
    // Calculate "this week" events
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    nextWeek.setHours(23, 59, 59, 999);
    
    // Filter events happening this week
    const eventsThisWeek = events.filter(event => {
      // Handle different date formats
      let eventDate;
      
      if (event.date) {
        // Try parsing the date string
        eventDate = new Date(event.date);
        
        // Check if date is valid
        if (isNaN(eventDate.getTime())) {
          console.log(`Invalid date format for event: ${event.title}, date: ${event.date}`);
          return false;
        }
        
        // Check if event is between today and next week
        return eventDate >= today && eventDate <= nextWeek;
      }
      
      return false;
    }).length;
    
    console.log(`Faculty ${facultyId} stats:`, {
      totalEvents,
      totalParticipants,
      eventsThisWeek,
      todayDate: today,
      nextWeekDate: nextWeek
    });
    
    res.json({
      totalEvents,
      totalParticipants,
      eventsThisWeek
    });
  } catch (err) {
    console.error("Error in faculty overview:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET ALL EVENTS FOR A FACULTY
router.get("/events/:facultyId", async (req, res) => {
  try {
    const { facultyId } = req.params;
    
    // Find all events assigned to this faculty
    const events = await Event.find({ facultyId }).sort({ date: 1 });
    
    // For each event, count registrations
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({
          eventId: event._id
        });
        
        return {
          _id: event._id,
          title: event.title,
          type: event.type,
          date: event.date,
          venue: event.venue,
          status: event.status,
          registrations: registrationCount
        };
      })
    );
    
    res.json(eventsWithCounts);
  } catch (err) {
    console.error("Error in faculty events:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET PARTICIPANTS FOR A SPECIFIC EVENT
router.get("/event/:eventId/participants", async (req, res) => {
  try {
    const { eventId } = req.params;
    
    // Find all registrations for this event and populate user details
    const registrations = await Registration.find({ eventId })
      .populate("userId", "name email usn")
      .sort({ createdAt: -1 });
    
    // Format the response
    const participants = registrations.map(reg => ({
      name: reg.userId.name,
      email: reg.userId.email,
      usn: reg.userId.usn,
      registeredAt: reg.createdAt
    }));
    
    res.json(participants);
  } catch (err) {
    console.error("Error fetching participants:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;