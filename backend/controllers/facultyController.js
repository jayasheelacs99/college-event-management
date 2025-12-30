const Faculty = require('../models/Faculty');
const mongoose = require('mongoose');

// Create a new faculty request
exports.createFacultyRequest = async (req, res) => {
  try {
    const { name, email, department, requestedFor } = req.body;
    const faculty = await Faculty.create({
      name,
      email,
      department,
      requestedFor,
      status: 'pending'
    });
    res.status(201).json({
      success: true,
      message: 'Faculty request created successfully',
      data: faculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating faculty request',
      error: error.message
    });
  }
};

// Get all pending faculty requests
exports.getPendingFaculty = async (req, res) => {
  try {
    const pendingFaculty = await Faculty.find({ status: 'pending' });
    res.status(200).json({
      success: true,
      data: pendingFaculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching pending faculty',
      error: error.message
    });
  }
};

// Get all approved faculty
exports.getApprovedFaculty = async (req, res) => {
  try {
    const approvedFaculty = await Faculty.find({ status: 'approved' });
    res.status(200).json({
      success: true,
      data: approvedFaculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching approved faculty',
      error: error.message
    });
  }
};

// Approve a faculty request
exports.approveFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await Faculty.findByIdAndUpdate(
      id,
      { 
        status: 'approved',
        role: role || 'Event Coordinator'
      },
      { new: true }
    );

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Faculty approved successfully',
      data: faculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving faculty',
      error: error.message
    });
  }
};

// Reject a faculty request
exports.rejectFaculty = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await Faculty.findByIdAndUpdate(
      id,
      { status: 'rejected' },
      { new: true }
    );

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Faculty request rejected',
      data: faculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error rejecting faculty',
      error: error.message
    });
  }
};

// Remove an approved faculty
exports.removeFaculty = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await Faculty.findByIdAndDelete(id);

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Faculty removed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error removing faculty',
      error: error.message
    });
  }
};