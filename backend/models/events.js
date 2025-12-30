const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String },            // technical, cultural, workshop etc
  date: { type: String },            // keep string for flexible display
  venue: { type: String },
  description: { type: String },
  status: { type: String, default: "upcoming" }, // upcoming | open | closed
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Event", eventSchema);
