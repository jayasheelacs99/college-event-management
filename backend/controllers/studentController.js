  const Registration = require("../models/Registration");
const User = require("../models/User");
const mongoose = require("mongoose");

// Get Student Overview
exports.getStudentOverview = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    const userObjectId = new mongoose.Types.ObjectId(studentId);
    
    const registeredCount = await Registration.countDocuments({ userId: userObjectId });
    
    const registrations = await Registration.find({ userId: userObjectId })
      .populate("eventId");
    
    console.log(`Found ${registrations.length} registrations for user ${studentId}`);
    
    const validRegistrations = registrations.filter(r => r.eventId != null);
    
    const completedEvents = validRegistrations.filter(r => {
      if (!r.eventId || !r.eventId.date) return false;
      
      const eventDate = new Date(r.eventId.date);
      return eventDate < today;
    });
    
    const certificateCount = completedEvents.length;
    
    const upcomingEvents = validRegistrations.filter(r => {
      if (!r.eventId || !r.eventId.date) return false;
      
      const eventDate = new Date(r.eventId.date);
      return eventDate >= today;
    });
    
    const upcomingThisWeek = upcomingEvents.filter(r => {
      const eventDate = new Date(r.eventId.date);
      return eventDate <= nextWeek;
    });
    
    res.json({
      registeredEvents: registeredCount,
      upcomingEventsCount: upcomingThisWeek.length,
      certificatesEarned: certificateCount,
      upcomingEventsList: upcomingEvents.map(r => ({
        eventName: r.eventId.title,
        eventDate: r.eventId.date,
        venue: r.eventId.venue,
        status: r.eventId.status,
        eventType: r.eventId.type
      }))
    });
  } catch (error) {
    console.error("Error in getStudentOverview:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get Registered Events
exports.getRegisteredEvents = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const userObjectId = new mongoose.Types.ObjectId(studentId);
    
    const registrations = await Registration.find({ userId: userObjectId })
      .populate("eventId")
      .sort({ createdAt: -1 });
    
    const validRegistrations = registrations.filter(r => r.eventId != null);
    
    const eventsWithStatus = validRegistrations.map(reg => {
      const eventDate = new Date(reg.eventId.date);
      
      let status = "Upcoming";
      if (eventDate.toDateString() === today.toDateString()) {
        status = "Today";
      } else if (eventDate < today) {
        status = "Completed";
      }
      
      return {
        _id: reg.eventId._id,
        title: reg.eventId.title,
        type: reg.eventId.type,
        date: reg.eventId.date,
        venue: reg.eventId.venue,
        description: reg.eventId.description,
        status: status,
        registeredAt: reg.createdAt,
        coordinator: reg.eventId.facultyId || "Not Assigned"
      };
    });
    
    res.json({
      success: true,
      count: eventsWithStatus.length,
      events: eventsWithStatus
    });
    
  } catch (error) {
    console.error("Error in getRegisteredEvents:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: error.message 
    });
  }
};

// Get Student Profile
exports.getStudentProfile = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    
    const student = await User.findById(studentId).select("-password");
    
    if (!student) {
      return res.status(404).json({ 
        success: false,
        message: "Student not found" 
      });
    }
    
    res.json({
      success: true,
      profile: {
        name: student.name,
        email: student.email,
        usn: student.usn,
        branch: student.branch || "Not Specified",
        year: student.year || "Not Specified"
      }
    });
    
  } catch (error) {
    console.error("Error in getStudentProfile:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: error.message 
    });
  }
};

// Update Student Profile
exports.updateStudentProfile = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const { name, usn, branch, year } = req.body;
    
    const student = await User.findById(studentId);
    
    if (!student) {
      return res.status(404).json({ 
        success: false,
        message: "Student not found" 
      });
    }
    
    if (name) student.name = name;
    if (usn) student.usn = usn;
    if (branch) student.branch = branch;
    if (year) student.year = year;
    
    await student.save();
    
    res.json({
      success: true,
      message: "Profile updated successfully",
      profile: {
        name: student.name,
        email: student.email,
        usn: student.usn,
        branch: student.branch,
        year: student.year
      }
    });
    
  } catch (error) {
    console.error("Error in updateStudentProfile:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: error.message 
    });
  }
};

// Change Password
exports.changePassword = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ 
        success: false,
        message: "All fields are required" 
      });
    }
    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ 
        success: false,
        message: "New passwords do not match" 
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: "Password must be at least 6 characters" 
      });
    }
    
    const student = await User.findById(studentId);
    
    if (!student) {
      return res.status(404).json({ 
        success: false,
        message: "Student not found" 
      });
    }
    
    if (student.password !== currentPassword) {
      return res.status(400).json({ 
        success: false,
        message: "Current password is incorrect" 
      });
    }
    
    student.password = newPassword;
    await student.save();
    
    res.json({
      success: true,
      message: "Password updated successfully"
    });
    
  } catch (error) {
    console.error("Error in changePassword:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: error.message 
    });
  }
};

// Delete Account
exports.deleteAccount = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    
    const student = await User.findByIdAndDelete(studentId);
    
    if (!student) {
      return res.status(404).json({ 
        success: false,
        message: "Student not found" 
      });
    }
    
    await Registration.deleteMany({ userId: studentId });
    
    res.json({
      success: true,
      message: "Account deleted successfully"
    });
    
  } catch (error) {
    console.error("Error in deleteAccount:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: error.message 
    });
  }
};
