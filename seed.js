require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./config/database");

const users = [
  { name: "Dr. Anil Kumar", email: "doctor@healthtech.com", password: "doctor123", role: "doctor" },
  { name: "Dr. Priya Sharma", email: "priya@healthtech.com", password: "doctor123", role: "doctor" },
  { name: "Rahul Verma", email: "rahul@patient.com", password: "patient123", role: "patient" },
  { name: "Sita Devi", email: "sita@patient.com", password: "patient123", role: "patient" },
];

users.forEach((u) => {
  bcrypt.hash(u.password, 10, (err, hashed) => {
    db.run(
      "INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [u.name, u.email, hashed, u.role],
      (err) => { if (!err) console.log(`Created: ${u.email}`); }
    );
  });
});