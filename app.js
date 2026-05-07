require("dotenv").config();
const express = require("express");
const app = express();

app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/prescriptions", require("./routes/prescriptionRoutes"));

app.get("/", (req, res) => res.json({ message: "HealthTech Prescription API running" }));
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found." }));

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
});