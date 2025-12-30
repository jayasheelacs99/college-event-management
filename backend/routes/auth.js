 const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Faculty = require("../models/Faculty"); // ✅ ADD THIS

// REGISTER USER
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, role, usn, department, requestedFor } = req.body; // ✅ Added faculty fields
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already registered" });
        }
        
        // Create user object
        const userData = { name, email, password, role };
        
        // Only add usn if role is student
        if (role === "student" && usn) {
            userData.usn = usn;
        }
        
        // Create user in User collection
        const newUser = new User(userData);
        await newUser.save();
        
        // ✅ IF FACULTY: Also create in Faculty collection
        if (role === "faculty") {
            const newFaculty = new Faculty({
                name: name,
                email: email,
                department: department || "Not Specified",
                requestedFor: requestedFor || "Event Coordinator",
                role: requestedFor || "Event Coordinator",
                status: "approved" // ✅ Auto-approve or set to "pending" if you want admin approval
            });
            await newFaculty.save();
        }
        
        res.json({ message: "User registered successfully!" });
    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({ error: err.message });
    }
});

// LOGIN USER
router.post("/login", async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        // Find user with email + role
        const user = await User.findOne({ email, role });
        if (!user) {
            return res.status(404).json({ msg: "User not found for this role" });
        }
        
        if (password !== user.password) {
            return res.status(400).json({ msg: "Incorrect password" });
        }
        
        // ✅ IF FACULTY: Check if they exist in Faculty collection, if not create them
        if (role === "faculty") {
            const facultyExists = await Faculty.findOne({ email });
            
            if (!facultyExists) {
                // Auto-create faculty record if missing
                const newFaculty = new Faculty({
                    name: user.name,
                    email: user.email,
                    department: "Not Specified",
                    requestedFor: "Event Coordinator",
                    role: "Event Coordinator",
                    status: "approved"
                });
                await newFaculty.save();
                console.log(`✅ Auto-created faculty record for ${email}`);
            }
        }
        
        res.json({
            msg: "Login successful",
            userId: user._id,
            name: user.name,
            email: user.email, // ✅ Added email - important for localStorage
            role: user.role,
            usn: user.usn
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
