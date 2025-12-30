const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration");

/* REGISTRATIONS TODAY COUNT */
router.get("/today/count", async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const count = await Registration.countDocuments({
      createdAt: { $gte: start, $lte: end }
    });

    res.json({ total: count });
  } catch (error) {
    res.status(500).json({ msg: "Error fetching today registrations" });
  }
});

/* REGISTRATIONS THIS WEEK (GRAPH) */
router.get("/week/stats", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - 6);

    const stats = await Registration.aggregate([
      {
        $match: {
          createdAt: { $gte: weekStart }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/create", async (req, res) => {
  try {
    const { eventId, userId } = req.body;
    
    if (!eventId || !userId) {
      return res.status(400).json({ msg: "eventId and userId are required" });
    }

    // ✅ CHECK IF ALREADY REGISTERED
    const existingRegistration = await Registration.findOne({
      eventId: eventId,
      userId: userId
    });

    if (existingRegistration) {
      return res.status(400).json({ 
        msg: "You are already registered for this event!" 
      });
    }

    // Create new registration
    const registration = await Registration.create({
      eventId,
      userId
    });

    res.json({
      msg: "Registered successfully",
      registration
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET ALL REGISTRATIONS (with populated data) ✅
router.get("/", async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("eventId", "title date venue")
      .populate("userId", "name email usn")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// DELETE registrations with invalid userId or eventId
router.delete("/cleanup", async (req, res) => {
  try {
    const allRegs = await Registration.find();
    let deletedCount = 0;
    
    for (const reg of allRegs) {
      const populated = await Registration.findById(reg._id)
        .populate('userId')
        .populate('eventId');
      
      if (!populated.userId || !populated.eventId) {
        await Registration.findByIdAndDelete(reg._id);
        deletedCount++;
      }
    }
    
    res.json({ msg: `Cleaned up ${deletedCount} invalid registrations` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

 // DELETE duplicate registrations (keep only the first one)
router.delete("/remove-duplicates", async (req, res) => {
  try {
    const allRegs = await Registration.find().sort({ createdAt: 1 }); // oldest first
    const seen = new Set();
    let deletedCount = 0;
    
    for (const reg of allRegs) {
      const key = `${reg.userId}_${reg.eventId}`;
      
      if (seen.has(key)) {
        // This is a duplicate, delete it
        await Registration.findByIdAndDelete(reg._id);
        deletedCount++;
      } else {
        // First occurrence, keep it
        seen.add(key);
      }
    }
    
    res.json({ msg: `Removed ${deletedCount} duplicate registrations` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
