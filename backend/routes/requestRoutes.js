const express = require("express");
const router = express.Router();

const Request = require("../models/Request");

// ============================
// GET PENDING APPROVALS COUNT
// ============================
router.get("/pending/count", async (req, res) => {
  try {
    const count = await Request.countDocuments({ status: "pending" });
    res.json({ total: count });
  } catch (error) {
    res.status(500).json({ msg: "Error fetching pending approvals" });
  }
});

module.exports = router;
