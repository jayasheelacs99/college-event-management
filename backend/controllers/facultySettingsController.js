  const User = require("../models/User");
const Faculty = require("../models/Faculty");

// Get faculty profile
exports.getFacultyProfile = async (req, res) => {
  try {
    const email = req.headers["x-user-email"];
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Get user data (for password operations)
    const user = await User.findOne({ email, role: "faculty" }).select("-password");
    
    // Get faculty data (for profile details)
    const faculty = await Faculty.findOne({ email });

    if (!user || !faculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    res.json({
      name: faculty.name,
      email: faculty.email,
      department: faculty.department
    });
  } catch (error) {
    console.error("Error fetching faculty profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update faculty profile (name, email, department)
exports.updateFacultyProfile = async (req, res) => {
  try {
    const oldEmail = req.headers["x-user-email"];
    const { name, email, department } = req.body;

    if (!oldEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Check if new email already exists (if email is being changed)
    if (email && email !== oldEmail) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    // Update User model
    const updatedUser = await User.findOneAndUpdate(
      { email: oldEmail, role: "faculty" },
      { 
        name: name || undefined,
        email: email || undefined 
      },
      { new: true, runValidators: true }
    );

    // Update Faculty model
    const updatedFaculty = await Faculty.findOneAndUpdate(
      { email: oldEmail },
      { 
        name: name || undefined,
        email: email || undefined,
        department: department || undefined 
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser || !updatedFaculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    res.json({
      message: "Profile updated successfully",
      data: {
        name: updatedFaculty.name,
        email: updatedFaculty.email,
        department: updatedFaculty.department
      }
    });
  } catch (error) {
    console.error("Error updating faculty profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const email = req.headers["x-user-email"];
    const { currentPassword, newPassword } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    // Find user with password field
    const user = await User.findOne({ email, role: "faculty" });

    if (!user) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    // Check if current password matches (plain text comparison - not secure but matches your current setup)
    if (user.password !== currentPassword) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete account
exports.deleteAccount = async (req, res) => {
  try {
    const email = req.headers["x-user-email"];

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Delete from User model
    const deletedUser = await User.findOneAndDelete({ email, role: "faculty" });

    // Delete from Faculty model
    const deletedFaculty = await Faculty.findOneAndDelete({ email });

    if (!deletedUser || !deletedFaculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({ message: "Server error" });
  }
};