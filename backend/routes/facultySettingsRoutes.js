 const express = require("express");
const router = express.Router();
const {
  getFacultyProfile,
  updateFacultyProfile,
  changePassword,
  deleteAccount
} = require("../controllers/facultySettingsController");

// Get faculty profile
router.get("/profile", getFacultyProfile);

// Update faculty profile
router.put("/profile", updateFacultyProfile);

// Change password
router.put("/change-password", changePassword);

// Delete account
router.delete("/account", deleteAccount);

module.exports = router;