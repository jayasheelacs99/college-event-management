 const express = require('express');
const router = express.Router();
const facultyController = require('../controllers/facultyController');

// Create a new faculty request
router.post('/create', facultyController.createFacultyRequest);

// Get all pending faculty requests
router.get('/pending', facultyController.getPendingFaculty);

// Get all approved faculty
router.get('/approved', facultyController.getApprovedFaculty);

// Approve a faculty request
router.put('/approve/:id', facultyController.approveFaculty);

// Reject a faculty request
router.put('/reject/:id', facultyController.rejectFaculty);

// Remove an approved faculty
router.delete('/remove/:id', facultyController.removeFaculty);

module.exports = router;