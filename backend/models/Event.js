const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    title: String,
    type: String,
    description: String,
    date: String,
    venue: String,
    status: String,
    facultyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Event", eventSchema);