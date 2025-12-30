 
const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");

// Get student overview statistics
router.get(
  "/overview/:studentId",
  studentController.getStudentOverview
);

// Get all registered events for a student
router.get(
  "/registered-events/:studentId",
  studentController.getRegisteredEvents
);

// Get student profile
router.get(
  "/profile/:studentId",
  studentController.getStudentProfile
);

// Update student profile
router.put(
  "/profile/:studentId",
  studentController.updateStudentProfile
);

// Change password
router.put(
  "/change-password/:studentId",
  studentController.changePassword
);

// Delete account
router.delete(
  "/delete-account/:studentId",
  studentController.deleteAccount
);

module.exports = router;