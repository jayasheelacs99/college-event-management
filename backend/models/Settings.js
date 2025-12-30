const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({
  systemName: { 
    type: String, 
    default: "BMSCE Event Hub" 
  },
  contactEmail: { 
    type: String, 
    default: "admin@bmsce.ac.in" 
  },
  instituteWebsite: { 
    type: String, 
    default: "https://bmsce.ac.in" 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Settings", settingsSchema);