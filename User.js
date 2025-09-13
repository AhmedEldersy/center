const db = require('../config/database');
const bcrypt = require('bcrypt');

class User {
  static async findByUsername(username) {
    return new Promise((resolve, reject) => {
      db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  }

  static async create(userData) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    return new Promise((resolve, reject) => {
      db.query(
        'INSERT INTO users (username, password, name, role, phone, parent_phone, grade) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userData.username, hashedPassword, userData.name, userData.role, userData.phone, userData.parentPhone, userData.grade],
        (err, results) => {
          if (err) return reject(err);
          resolve(results.insertId);
        }
      );
    });
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;