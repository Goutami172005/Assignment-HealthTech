const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "healthtech_secret_key_2024";

function authenticate(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, message: "No token provided." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
}

function doctorOnly(req, res, next) {
  if (req.user.role !== "doctor")
    return res.status(403).json({ success: false, message: "Doctors only." });
  next();
}

module.exports = { authenticate, doctorOnly, JWT_SECRET };