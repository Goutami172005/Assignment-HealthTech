const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const UserModel = require("../models/userModel");
const { JWT_SECRET } = require("../middleware/authMiddleware");

function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: "All fields required." });

  UserModel.findByEmail(email, (err, existing) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    if (existing) return res.status(409).json({ success: false, message: "Email already registered." });

    bcrypt.hash(password, 10, (err, hashed) => {
      if (err) return res.status(500).json({ success: false, message: "Server error." });

      UserModel.create({ name, email, password: hashed, role: "patient" }, (err, row) => {
        if (err) return res.status(500).json({ success: false, message: "Server error." });
        return res.status(201).json({ success: true, message: "Registered successfully.", data: { id: row.id, name, email, role: "patient" } });
      });
    });
  });
}

function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, message: "Email and password required." });

  UserModel.findByEmail(email, (err, user) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    if (!user) return res.status(401).json({ success: false, message: "Invalid credentials." });

    bcrypt.compare(password, user.password, (err, match) => {
      if (err || !match) return res.status(401).json({ success: false, message: "Invalid credentials." });

      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "8h" }
      );
      return res.status(200).json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
    });
  });
}

function me(req, res) {
  UserModel.findById(req.user.id, (err, user) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    return res.status(200).json({ success: true, data: user });
  });
}

module.exports = { register, login, me };