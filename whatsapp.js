// routes/whatsapp.js
const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const twilio = require('twilio');

// إعداد Twilio للواتساب (تأكد من إضافة المفاتيح في .env)
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// إرسال تقرير الحضور عبر الواتساب
router.post('/send-attendance-report', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const { date, grade } = req.body;
        
        // هنا يجب جلب بيانات الحضور من قاعدة البيانات
        // سنستخدم البيانات المخزنة محلياً للتوضيح
        
        let reportMessage = `📊 تقرير الحضور والغياب\n📅 التاريخ: ${date}\n\n`;
        
        if (grade) {
            reportMessage += `🎓 الصف: ${grade}\n\n`;
        }
        
        // إضافة تفاصيل الحضور
        // (هذا مثال، في التطبيق الحقيقي يجب جلب البيانات من قاعدة البيانات)
        
        reportMessage += `✅ الحضور: 15 طالب\n❌ الغياب: 3 طلاب\n⏰ المتأخرين: 2 طلاب\n\n`;
        reportMessage += `📈 نسبة الحضور: 75%`;
        
        // إرسال الرسالة عبر الواتساب
        // (هذا مثال، في التطبيق الحقيقي يجب إضافة أرقام المشرفين)
        try {
            const message = await client.messages.create({
                body: reportMessage,
                from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
                to: `whatsapp:${process.env.ADMIN_PHONE_NUMBER}`
            });
            
            res.json({ success: true, message: 'تم إرسال التقرير بنجاح', sid: message.sid });
        } catch (twilioError) {
            console.error('Twilio error:', twilioError);
            res.json({ success: false, message: 'خطأ في إرسال الرسالة عبر الواتساب' });
        }
        
    } catch (error) {
        console.error('Error sending attendance report:', error);
        res.status(500).json({ success: false, message: 'خطأ في الخادم' });
    }
});

// إرسال نتائج الامتحانات عبر الواتساب
router.post('/send-exam-results', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const { examId } = req.body;
        
        // هنا يجب جلب نتائج الامتحان من قاعدة البيانات
        // سنستخدم البيانات المخزنة محلياً للتوضيح
        
        let resultsMessage = `📝 تقرير نتائج الامتحان\n\n`;
        resultsMessage += `📚 الامتحان: امتحان الرياضيات الشهري\n`;
        resultsMessage += `📅 التاريخ: ${new Date().toLocaleDateString('ar-EG')}\n\n`;
        
        resultsMessage += `🏆 أعلى درجة: 95/100\n`;
        resultsMessage += `📊 متوسط الدرجات: 78/100\n`;
        resultsMessage += `👥 عدد الطلاب: 20 طالب\n\n`;
        
        resultsMessage += `✅ الناجحون: 18 طالب\n`;
        resultsMessage += `❌ الراسبون: 2 طالب\n`;
        resultsMessage += `📈 نسبة النجاح: 90%`;
        
        // إرسال الرسالة عبر الواتساب
        try {
            const message = await client.messages.create({
                body: resultsMessage,
                from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
                to: `whatsapp:${process.env.ADMIN_PHONE_NUMBER}`
            });
            
            res.json({ success: true, message: 'تم إرسال النتائج بنجاح', sid: message.sid });
        } catch (twilioError) {
            console.error('Twilio error:', twilioError);
            res.json({ success: false, message: 'خطأ في إرسال الرسالة عبر الواتساب' });
        }
        
    } catch (error) {
        console.error('Error sending exam results:', error);
        res.status(500).json({ success: false, message: 'خطأ في الخادم' });
    }
});

module.exports = router;