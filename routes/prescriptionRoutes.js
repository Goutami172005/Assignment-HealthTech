const express = require("express");
const router = express.Router();
const { createPrescription, updatePrescription, getMyPrescriptions, getPrescriptionById, getAllPatients } = require("../controllers/prescriptionController");
const { authenticate, doctorOnly } = require("../middleware/authMiddleware");

router.use(authenticate);

router.post("/", doctorOnly, createPrescription);
router.put("/:id", doctorOnly, updatePrescription);
router.get("/patients", doctorOnly, getAllPatients);
router.get("/my", getMyPrescriptions);
router.get("/:id", getPrescriptionById);

module.exports = router;