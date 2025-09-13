// app.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const axios = require('axios'); // إضافة axios للاتصال بـ Open AI

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// تحميل الملفات بشكل آمن مع معالجة الأخطاء
const loadRoute = (routePath, routeName) => {
  try {
    if (fs.existsSync(routePath)) {
      return require(routePath);
    } else {
      console.warn(`تحذير: ملف ${routeName} غير موجود في المسار ${routePath}`);
      return express.Router(); // إرجاع مسار فارغ بدلاً من التوقف
    }
  } catch (error) {
    console.error(`خطأ في تحميل ${routeName}:`, error);
    return express.Router(); // إرجاع مسار فارغ بدلاً من التوقف
  }
};

// Routes
app.use('/api/auth', loadRoute('./routes/auth', 'auth'));
app.use('/api/students', loadRoute('./routes/students', 'students'));
app.use('/api/attendance', loadRoute('./routes/attendance', 'attendance'));
app.use('/api/exams', loadRoute('./routes/exams', 'exams'));
app.use('/api/whatsapp', loadRoute('./routes/whatsapp', 'whatsapp'));
// يمكنك إضافة بقية المسارات هنا

// Python AI Chatbot endpoint - استخدام Open AI بدلاً من Python
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    // استخدام Open AI API
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "أنت مساعد تعليمي ذكي متخصص في المساعدة في المواد الدراسية للطلاب من الصف الأول الإعدادي إلى الصف الثالث الثانوي. يمكنك المساعدة في الرياضيات، الفيزياء، الكيمياء، الأحياء، والمواد الأخرى. قدم إجابات واضحة ومفيدة."
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const aiResponse = response.data.choices[0].message.content;
    res.json({ response: aiResponse });
    
  } catch (error) {
    console.error('خطأ في الاتصال بـ Open AI:', error);
    
    // استخدام النسخة الاحتياطية المحلية في حالة فشل الاتصال
    const pythonScriptPath = path.join(__dirname, 'python', 'ai_chatbot.py');
    
    if (!fs.existsSync(pythonScriptPath)) {
      return res.json({ response: "عذراً، نظام المساعدة غير متاح حالياً. جرب سؤالاً عن مواضيع دراسية مثل الرياضيات أو الفيزياء." });
    }
    
    const pythonProcess = spawn('python', [pythonScriptPath, message]);
    
    let response = '';
    pythonProcess.stdout.on('data', (data) => {
      response += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      console.error(`Python error: ${data}`);
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        res.json({ response });
      } else {
        res.json({ response: "عذراً، حدث خطأ في معالجة سؤالك. جرب سؤالاً آخر." });
      }
    });
  }
});

// Route for testing if server is working
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'الخادم يعمل بشكل صحيح' });
});

// بدء الخادم
app.listen(PORT, () => {
  console.log(`الخادم يعمل على المنفذ ${PORT}`);
  console.log(`تستطيع الوصول إلى الخادم عبر: http://localhost:${PORT}`);
});

// معالجة الأخط غير المتوقعة
process.on('uncaughtException', (error) => {
  console.error('خطأ غير متوقع:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('رفض غير معالج في:', promise, 'السبب:', reason);
});