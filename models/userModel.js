const db = require("../config/database");

class UserModel {
  static findByEmail(email, callback) {
    db.get("SELECT * FROM users WHERE email = ?", [email], callback);
  }

  static findById(id, callback) {
    db.get("SELECT id, name, email, role, created_at FROM users WHERE id = ?", [id], callback);
  }

  static create({ name, email, password, role }, callback) {
    db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, password, role],
      function (err) {
        callback(err, { id: this.lastID });
      }
    );
  }

  static getAllPatients(callback) {
    db.all("SELECT id, name, email FROM users WHERE role = 'patient'", [], callback);
  }
}

module.exports = UserModel;