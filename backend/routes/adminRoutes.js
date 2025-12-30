const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Settings = require("../models/Settings");
 

// GET GENERAL SETTINGS
router.get("/settings", async (req, res) => {
  try {
    // Find settings (there should only be one document)
    let settings = await Settings.findOne();
    
    // If no settings exist, create default settings
    if (!settings) {
      settings = new Settings({
        systemName: "BMSCE Event Hub",
        contactEmail: "admin@bmsce.ac.in",
        instituteWebsite: "https://bmsce.ac.in"
      });
      await settings.save();
    }
    
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE GENERAL SETTINGS
router.put("/settings", async (req, res) => {
  try {
    const { systemName, contactEmail, instituteWebsite } = req.body;
    
    // Find and update settings, or create if doesn't exist
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings({
        systemName,
        contactEmail,
        instituteWebsite
      });
    } else {
      settings.systemName = systemName;
      settings.contactEmail = contactEmail;
      settings.instituteWebsite = instituteWebsite;
    }
    
    await settings.save();
    res.json({ 
      message: "Settings updated successfully!",
      settings 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CHANGE ADMIN PASSWORD
router.put("/change-password", async (req, res) => {
  try {
    const { userId, currentPassword, newPassword, confirmPassword } = req.body;
    
    // Validate inputs
    if (!userId || !currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }
    
    // Check if new password matches confirm password
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: "New passwords do not match" });
    }
    
    // Check if new password is strong enough
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    
    // Find admin user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Verify current password
    if (user.password !== currentPassword) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.json({ message: "Password updated successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET ALL FACULTY MEMBERS (for dropdown)
router.get("/faculty-list", async (req, res) => {
  try {
    const facultyList = await User.find({ role: "faculty" }).select("name email");
    res.json(facultyList);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;