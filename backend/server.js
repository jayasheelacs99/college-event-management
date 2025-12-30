 const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const path = require("path");
const adminRoutes = require("./routes/adminRoutes");
const facultyDashboardRoutes = require("./routes/facultyDashboardRoutes");
const studentRoutes = require("./routes/studentRoutes");
const facultySettingsRoutes = require("./routes/facultySettingsRoutes");

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'x-user-email', 'x-user-role']
}));

// Serve frontend files
app.use(express.static(path.join(__dirname, "../")));

// DB connect
connectDB();

// AUTH routes
app.use("/api/auth", require("./routes/auth"));

// EVENT routes
app.use("/api/events", require("./routes/eventRoutes"));

// REGISTRATION routes
app.use("/api/registrations", require("./routes/registrationRoutes"));

// REQUEST routes
app.use("/api/requests", require("./routes/requestRoutes"));

// FACULTY routes
app.use("/api/faculty", require("./routes/faculty"));

// STUDENT routes
app.use("/api/student", studentRoutes);

// ADMIN routes
app.use("/api/admin", adminRoutes);

// FACULTY DASHBOARD routes
app.use("/api/faculty-dashboard", facultyDashboardRoutes);

// FACULTY SETTINGS routes
app.use("/api/faculty-settings", facultySettingsRoutes);

// START SERVER
app.listen(5000, () => console.log("Server running on port 5000"));
