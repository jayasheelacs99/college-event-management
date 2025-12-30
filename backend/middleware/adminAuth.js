const User = require("../models/User");

module.exports = async function (req, res, next) {
  try {
    // Prefer headers, fallback to body
    const email = req.headers["x-user-email"] || (req.body && req.body.email);
    const role = req.headers["x-user-role"] || (req.body && req.body.role);

    if (!email || !role) {
      return res.status(401).json({ msg: "Missing authentication headers (x-user-email, x-user-role)" });
    }

    const user = await User.findOne({ email, role });
    if (!user) {
      return res.status(403).json({ msg: "Access denied: user not found or role mismatch" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ msg: "Access denied: admin only" });
    }

    // attach user to request
    req.user = user;
    next();

  } catch (err) {
    console.error("adminAuth error:", err);
    res.status(500).json({ error: err.message });
  }
};
