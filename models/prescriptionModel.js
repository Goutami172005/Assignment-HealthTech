const db = require("../config/database");

class PrescriptionModel {
  static create({ doctor_id, patient_id, medication, dosage, instructions, diagnosis }, callback) {
    db.run(
      `INSERT INTO prescriptions (doctor_id, patient_id, medication, dosage, instructions, diagnosis)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [doctor_id, patient_id, medication, dosage, instructions || "", diagnosis || ""],
      function (err) {
        if (err) return callback(err);
        db.get("SELECT * FROM prescriptions WHERE id = ?", [this.lastID], callback);
      }
    );
  }

  static update(id, { medication, dosage, instructions, diagnosis, status }, callback) {
    db.run(
      `UPDATE prescriptions SET medication=?, dosage=?, instructions=?, diagnosis=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [medication, dosage, instructions, diagnosis, status, id],
      function (err) {
        if (err) return callback(err);
        PrescriptionModel.findById(id, callback);
      }
    );
  }

  static findById(id, callback) {
    db.get(
      `SELECT p.*, d.name as doctor_name, d.email as doctor_email,
              pt.name as patient_name, pt.email as patient_email
       FROM prescriptions p
       JOIN users d ON p.doctor_id = d.id
       JOIN users pt ON p.patient_id = pt.id
       WHERE p.id = ?`,
      [id],
      callback
    );
  }

  static findByDoctorId(doctor_id, callback) {
    db.all(
      `SELECT p.*, pt.name as patient_name, pt.email as patient_email
       FROM prescriptions p JOIN users pt ON p.patient_id = pt.id
       WHERE p.doctor_id = ? ORDER BY p.created_at DESC`,
      [doctor_id],
      callback
    );
  }

  static findByPatientId(patient_id, callback) {
    db.all(
      `SELECT p.*, d.name as doctor_name, d.email as doctor_email
       FROM prescriptions p JOIN users d ON p.doctor_id = d.id
       WHERE p.patient_id = ? ORDER BY p.created_at DESC`,
      [patient_id],
      callback
    );
  }
}

module.exports = PrescriptionModel;