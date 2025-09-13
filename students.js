const express = require('express');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const router = express.Router();
const db = require('../config/database');

// الحصول على جميع الطلاب (للمدير فقط)
router.get('/', authenticateToken, authorizeAdmin, (req, res) => {
  const { name, grade, phone } = req.query;
  
  let query = `
    SELECT s.*, u.username 
    FROM students s 
    LEFT JOIN users u ON s.user_id = u.id 
    WHERE 1=1
  `;
  let params = [];
  
  if (name) {
    query += ' AND s.name LIKE ?';
    params.push(`%${name}%`);
  }
  
  if (grade) {
    query += ' AND s.grade = ?';
    params.push(grade);
  }
  
  if (phone) {
    query += ' AND (s.phone LIKE ? OR s.parent_phone LIKE ?)';
    params.push(`%${phone}%`, `%${phone}%`);
  }
  
  db.query(query, params, (err, results) => {
    if (err) {
      console.error('خطأ في جلب الطلاب:', err);
      return res.status(500).json({ error: 'خطأ في الخادم' });
    }
    res.json(results);
  });
});

// إضافة طالب جديد
router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { name, phone, parentPhone, grade, username, password } = req.body;
    
    // إنشاء مستخدم جديد
    const db = require('../config/database');
    const hashedPassword = await require('bcrypt').hash(password, 10);
    
    db.query(
      'INSERT INTO users (username, password, name, role, phone, parent_phone, grade) VALUES (?, ?, ?, "student", ?, ?, ?)',
      [username, hashedPassword, name, phone, parentPhone, grade],
      (err, result) => {
        if (err) {
          console.error('خطأ في إضافة المستخدم:', err);
          return res.status(500).json({ error: 'خطأ في الخادم' });
        }
        
        const userId = result.insertId;
        
        // إضافة الطالب
        db.query(
          'INSERT INTO students (user_id, name, phone, parent_phone, grade) VALUES (?, ?, ?, ?, ?)',
          [userId, name, phone, parentPhone, grade],
          (err, result) => {
            if (err) {
              console.error('خطأ في إضافة الطالب:', err);
              return res.status(500).json({ error: 'خطأ في الخادم' });
            }
            
            res.json({ message: 'تم إضافة الطالب بنجاح', id: result.insertId });
          }
        );
      }
    );
  } catch (error) {
    console.error('خطأ في إضافة الطالب:', error);
    res.status(500).json({ error: 'خطأ في الخادم' });
  }
});

// حذف طالب
router.delete('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const studentId = req.params.id;
  
  db.query('DELETE FROM students WHERE id = ?', [studentId], (err, result) => {
    if (err) {
      console.error('خطأ في حذف الطالب:', err);
      return res.status(500).json({ error: 'خطأ في الخادم' });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'الطالب غير موجود' });
    }
    
    res.json({ message: 'تم حذف الطالب بنجاح' });
  });
});

module.exports = router;