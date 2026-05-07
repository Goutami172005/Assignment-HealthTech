const PrescriptionModel = require("../models/prescriptionModel");
const UserModel = require("../models/userModel");

function createPrescription(req, res) {
  const { patient_id, medication, dosage, instructions, diagnosis } = req.body;
  if (!patient_id || !medication || !dosage)
    return res.status(400).json({ success: false, message: "patient_id, medication, dosage required." });

  UserModel.findById(patient_id, (err, patient) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    if (!patient || patient.role !== "patient")
      return res.status(404).json({ success: false, message: "Patient not found." });

    PrescriptionModel.create(
      { doctor_id: req.user.id, patient_id, medication, dosage, instructions, diagnosis },
      (err, prescription) => {
        if (err) return res.status(500).json({ success: false, message: "Server error." });
        return res.status(201).json({ success: true, message: "Prescription created.", data: prescription });
      }
    );
  });
}

function updatePrescription(req, res) {
  PrescriptionModel.findById(req.params.id, (err, existing) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    if (!existing) return res.status(404).json({ success: false, message: "Prescription not found." });
    if (existing.doctor_id !== req.user.id)
      return res.status(403).json({ success: false, message: "You can only update your own prescriptions." });

    const { medication, dosage, instructions, diagnosis, status } = req.body;
    const validStatuses = ["active", "completed", "cancelled"];
    if (status && !validStatuses.includes(status))
      return res.status(400).json({ success: false, message: `Status must be: ${validStatuses.join(", ")}` });

    PrescriptionModel.update(
      req.params.id,
      {
        medication: medication || existing.medication,
        dosage: dosage || existing.dosage,
        instructions: instructions !== undefined ? instructions : existing.instructions,
        diagnosis: diagnosis !== undefined ? diagnosis : existing.diagnosis,
        status: status || existing.status,
      },
      (err, updated) => {
        if (err) return res.status(500).json({ success: false, message: "Server error." });
        return res.status(200).json({ success: true, message: "Prescription updated.", data: updated });
      }
    );
  });
}

function getMyPrescriptions(req, res) {
  if (req.user.role === "doctor") {
    PrescriptionModel.findByDoctorId(req.user.id, (err, rows) => {
      if (err) return res.status(500).json({ success: false, message: "Server error." });
      return res.status(200).json({ success: true, count: rows.length, data: rows });
    });
  } else {
    PrescriptionModel.findByPatientId(req.user.id, (err, rows) => {
      if (err) return res.status(500).json({ success: false, message: "Server error." });
      return res.status(200).json({ success: true, count: rows.length, data: rows });
    });
  }
}

function getPrescriptionById(req, res) {
  PrescriptionModel.findById(req.params.id, (err, prescription) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    if (!prescription) return res.status(404).json({ success: false, message: "Not found." });

    const isOwnerDoctor = req.user.role === "doctor" && prescription.doctor_id === req.user.id;
    const isAssignedPatient = req.user.role === "patient" && prescription.patient_id === req.user.id;
    if (!isOwnerDoctor && !isAssignedPatient)
      return res.status(403).json({ success: false, message: "Access denied." });

    return res.status(200).json({ success: true, data: prescription });
  });
}

function getAllPatients(req, res) {
  UserModel.getAllPatients((err, patients) => {
    if (err) return res.status(500).json({ success: false, message: "Server error." });
    return res.status(200).json({ success: true, count: patients.length, data: patients });
  });
}

module.exports = { createPrescription, updatePrescription, getMyPrescriptions, getPrescriptionById, getAllPatients };