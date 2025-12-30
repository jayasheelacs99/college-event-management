 const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  usn: { 
    type: String,
    required: function () {
      return this.role === "student";
    }
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: {
    type: String,
    enum: ["student", "faculty", "admin"],
    default: "student"
  },
  branch: {
    type: String,
    default: "Not Specified"
  },
  year: {
    type: String,
    default: "Not Specified"
  }
});

module.exports = mongoose.model("User", userSchema);
