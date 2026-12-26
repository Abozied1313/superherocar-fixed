// ═══════════════════════════════════════════════════
// Gemini Backend Proxy — Express/Node.js API Server
// يُشغَّل على سيرفر منفصل — المفتاح لا يخرج للـ client أبداً
// ═══════════════════════════════════════════════════
// ملف: api-server/server.js
// تشغيل: node server.js
// متغيرات البيئة مطلوبة في ملف .env على السيرفر:
//   GEMINI_API_KEY=AIzaSy_...
//   PORT=3001
//   ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
// ═══════════════════════════════════════════════════

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ─── Config ─────────────────────────────────────────
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL   = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const PORT           = process.env.PORT || 3001;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

if (!GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY مفقود من .env السيرفر');
  process.exit(1);
}

// ─── CORS ────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    // السماح بطلبات بدون origin (مثل mobile apps)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('غير مسموح من هذا المصدر'));
    }
  },
  methods: ['POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));

// ─── Rate Limiting ───────────────────────────────────
// حد عام: 100 طلب / 15 دقيقة لكل IP
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'تجاوزت حد الطلبات. انتظر 15 دقيقة.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// حد التشخيص: 10 طلبات / دقيقة لكل IP (أشد)
const diagnosisLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'تجاوزت حد طلبات التشخيص. انتظر دقيقة.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// حد الشات: 30 رسالة / دقيقة لكل IP
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'تجاوزت حد رسائل الشات. انتظر دقيقة.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(generalLimiter);

// ─── Auth Validation Middleware ───────────────────────
// التحقق من Firebase ID Token (اختياري إذا Firebase موجود)
// يمكن استبداله بـ JWT أو API Key للسيرفر
function validateAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  
  // في وضع التطوير: تجاوز التحقق
  if (process.env.NODE_ENV === 'development') {
    req.userId = 'dev-user';
    return next();
  }
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'مطلوب تسجيل الدخول أولاً' });
  }

  // هنا يمكن إضافة Firebase Admin SDK للتحقق من الـ Token
  // مثال: admin.auth().verifyIdToken(token)
  const token = authHeader.split(' ')[1];
  if (!token || token.length < 20) {
    return res.status(401).json({ error: 'رمز المصادقة غير صالح' });
  }

  req.userToken = token;
  next();
}

// ─── Helper: Call Gemini API ─────────────────────────
async function callGemini(contents, generationConfig = {}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents, generationConfig }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.error?.message || `Gemini API error: ${response.status}`);
  }

  return response.json();
}

// ─── System Prompts ───────────────────────────────────
const CAR_DIAGNOSIS_PROMPT = `أنت خبير ميكانيكا سيارات متخصص.
مهمتك: تشخيص مشاكل السيارات بناءً على الصور أو الأوصاف النصية.

قواعد الإجابة:
- الإجابة دائماً بالعربية
- استخدم مصطلحات بسيطة يفهمها المستخدم العادي
- حدد مستوى الخطورة: (حرج / عالي / متوسط / منخفض)
- اذكر التكلفة التقريبية بالجنيه المصري
- أعط 3-5 توصيات عملية
- إذا الحالة خطيرة، أكد على التوقف الفوري
- تذكر دائماً أن هذا تشخيص تقديري وليس بديلاً عن فني متخصص

الرد يكون JSON فقط بهذا الشكل:
{
  "issue": "اسم المشكلة",
  "description": "وصف تفصيلي",
  "severity": "critical|high|medium|low",
  "confidence": 85,
  "recommendedAction": "الإجراء المطلوب",
  "estimatedCost": "200 - 500 جنيه",
  "recommendations": ["توصية 1", "توصية 2", "توصية 3"],
  "urgency": "فوري|خلال أسبوع|خلال شهر|غير عاجل"
}`;

// ─── Route: Diagnose from Image ───────────────────────
app.post('/api/diagnose/image', diagnosisLimiter, validateAuth, async (req, res) => {
  try {
    const { imageBase64, carInfo } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'الصورة مطلوبة' });
    }

    // التحقق من حجم الصورة (max 5MB)
    const imageData = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
    const imageSizeBytes = (imageData.length * 3) / 4;
    if (imageSizeBytes > MAX_IMAGE_SIZE) {
      return res.status(413).json({ error: 'الصورة كبيرة جداً. الحد الأقصى 5MB' });
    }

    // التحقق من أن الملف صورة فعلاً
    if (!imageBase64.match(/^data:image\/(jpeg|png|webp|heic);base64,/)) {
      return res.status(400).json({ error: 'نوع الملف غير مدعوم. استخدم JPEG أو PNG' });
    }

    const prompt = carInfo
      ? `${CAR_DIAGNOSIS_PROMPT}\n\nمعلومات السيارة: ${carInfo}`
      : CAR_DIAGNOSIS_PROMPT;

    const data = await callGemini(
      [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: 'image/jpeg', data: imageData } },
        ],
      }],
      { temperature: 0.3, maxOutputTokens: 1024, responseMimeType: 'application/json' }
    );

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const result = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, result });

  } catch (err) {
    console.error('Diagnosis image error:', err.message);
    res.status(500).json({ error: 'فشل التشخيص. حاول مجدداً.' });
  }
});

// ─── Route: Diagnose from Text ────────────────────────
app.post('/api/diagnose/text', diagnosisLimiter, validateAuth, async (req, res) => {
  try {
    const { description, carInfo } = req.body;

    if (!description || description.trim().length < 5) {
      return res.status(400).json({ error: 'الوصف قصير جداً. أضف تفاصيل أكثر.' });
    }
    if (description.length > 2000) {
      return res.status(400).json({ error: 'الوصف طويل جداً. الحد الأقصى 2000 حرف.' });
    }

    const fullPrompt = `${CAR_DIAGNOSIS_PROMPT}
${carInfo ? `\nمعلومات السيارة: ${carInfo}` : ''}

وصف المشكلة من المستخدم:
"${description}"`;

    const data = await callGemini(
      [{ parts: [{ text: fullPrompt }] }],
      { temperature: 0.3, maxOutputTokens: 1024, responseMimeType: 'application/json' }
    );

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const result = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, result });

  } catch (err) {
    console.error('Diagnosis text error:', err.message);
    res.status(500).json({ error: 'فشل التشخيص. حاول مجدداً.' });
  }
});

// ─── Route: Chat Assistant ────────────────────────────
app.post('/api/chat', chatLimiter, validateAuth, async (req, res) => {
  try {
    const { messages, carInfo } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'الرسائل مطلوبة' });
    }
    if (messages.length > 50) {
      return res.status(400).json({ error: 'المحادثة طويلة جداً. ابدأ محادثة جديدة.' });
    }

    // التحقق من طول كل رسالة
    for (const msg of messages) {
      if (msg.text && msg.text.length > 1000) {
        return res.status(400).json({ error: 'الرسالة طويلة جداً. الحد الأقصى 1000 حرف.' });
      }
    }

    const systemContext = `أنت مساعد ذكي متخصص في السيارات.
اسمك "سوبر هيرو". تتحدث العربية بشكل طبيعي وودود.
${carInfo ? `سيارة المستخدم: ${carInfo}` : ''}
أجب بإيجاز وعملية. التكاليف دائماً بالجنيه المصري.`;

    const contents = [
      { role: 'user', parts: [{ text: systemContext }] },
      { role: 'model', parts: [{ text: 'أهلاً! أنا سوبر هيرو، مساعدك لكل ما يخص سيارتك. كيف أساعدك؟' }] },
      ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
    ];

    const data = await callGemini(
      contents,
      { temperature: 0.7, maxOutputTokens: 512 }
    );

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
      ?? 'عذراً، لم أفهم السؤال. أعد المحاولة.';

    res.json({ success: true, reply });

  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: 'خطأ في المساعد الذكي. حاول مجدداً.' });
  }
});

// ─── Route: Diagnose from Audio ───────────────────────
const MAX_AUDIO_SIZE = 6 * 1024 * 1024; // 6MB

app.post('/api/diagnose/audio', diagnosisLimiter, validateAuth, async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', carInfo } = req.body;

    if (!audioBase64) {
      return res.status(400).json({ error: 'ملف الصوت مطلوب' });
    }

    const base64Data = audioBase64.replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '');
    const audioSizeBytes = (base64Data.length * 3) / 4;
    if (audioSizeBytes > MAX_AUDIO_SIZE) {
      return res.status(413).json({ error: 'ملف الصوت كبير جداً. الحد الأقصى 6MB' });
    }

    const prompt = `${CAR_DIAGNOSIS_PROMPT}\n${carInfo ? `معلومات السيارة: ${carInfo}\n` : ''}استمع لصوت محرك السيارة أو الصوت المرفق وشخّص العطل المحتمل بدقة.`;

    const data = await callGemini(
      [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType, data: base64Data } },
        ],
      }],
      { temperature: 0.3, maxOutputTokens: 1024, responseMimeType: 'application/json' }
    );

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const result = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, result });

  } catch (err) {
    console.error('Diagnosis audio error:', err.message);
    res.status(500).json({ error: 'فشل تحليل الصوت. حاول مجدداً.' });
  }
});

// ─── Health Check ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Start ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Super Hero Car API running on port ${PORT}`);
  console.log(`🔑 Gemini Model: ${GEMINI_MODEL}`);
  console.log(`🌍 Allowed Origins: ${allowedOrigins.join(', ')}`);
});
