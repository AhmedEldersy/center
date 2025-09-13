// routes/auth.js
const express = require('express');
const router = express.Router();

// routes بسيطة للاختبار
router.post('/login', (req, res) => {
  // بيانات مستخدمين افتراضية للاختبار
  const users = [
    { id: 1, username: 'admin', password: 'admin123', name: 'المدير', role: 'admin' },
    { id: 2, username: 'student1', password: '123', name: 'أحمد محمد', role: 'student', grade: 'الصف الثالث الثانوي' }
  ];
  
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    // في تطبيق حقيقي، نستخدم JWT هنا
    res.json({ 
      success: true, 
      user: { 
        id: user.id, 
        username: user.username, 
        name: user.name, 
        role: user.role,
        grade: user.grade || ''
      } 
    });
  } else {
    res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
  }
});

module.exports = router;