// ═══════════════════════════════════════════════════
// Gemini AI Client — يتصل بالـ Backend Proxy فقط
// المفتاح يبقى على السيرفر — لا يُرسَل للـ client
// ═══════════════════════════════════════════════════
import { firebaseAuth } from '@/config/firebase';

// رابط الـ Backend API (يُحدَّث بعنوان السيرفر الحقيقي عند النشر)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// وضع Dev/Mock: مسموح فقط في بيئة التطوير
const APP_ENV = import.meta.env.VITE_APP_ENV || 'development';
const isProduction = APP_ENV === 'production';

// في الإنتاج: نتحقق أن رابط الـ API حقيقي
if (isProduction && (!import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL.includes('localhost'))) {
  console.error('❌ CRITICAL: VITE_API_BASE_URL غير مضبوط للإنتاج!');
}

// وضع Mock: مسموح فقط في التطوير والاختبار
const isGeminiMock = !isProduction && (
  !import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL.includes('localhost')
);

// ─── قائمة التشخيصات الوهمية (للتطوير فقط) ─────────
const mockDiagnoseResults: DiagnosisResult[] = [
  {
    issue: "تآكل وسادات الفرامل (تيل الفرامل)",
    description: "تآكل تيل الفرامل الأمامي مما يؤدي إلى سماع صوت احتكاك معدني عند الضغط على الفرامل.",
    severity: "high",
    confidence: 92,
    recommendedAction: "يجب تغيير تيل الفرامل الأمامي في أقرب وقت.",
    estimatedCost: "400 - 850 جنيه",
    recommendations: [
      "تجنب الفرملة المفاجئة حالياً",
      "زيارة فني فرامل لفحص سماكة التيل",
      "استبدال وسادات الفرامل بقطع غيار أصلية"
    ],
    urgency: "خلال أسبوع"
  },
  {
    issue: "ضعف جهد بطارية السيارة",
    description: "البطارية تقترب من نهاية عمرها الافتراضي أو هناك ضعف في شحنها من الدينامو.",
    severity: "medium",
    confidence: 87,
    recommendedAction: "فحص جهد البطارية وكفاءة الدينامو عند كهربائي سيارات.",
    estimatedCost: "1600 - 2600 جنيه (في حال استبدال البطارية)",
    recommendations: [
      "تنظيف أصابع البطارية من التكلسات",
      "تجنب تشغيل الكهربائيات قبل تدوير المحرك",
      "فحص سير الدينامو للتأكد من عدم ارتخائه"
    ],
    urgency: "خلال أيام"
  },
  {
    issue: "تسريب طفيف في زيت المحرك",
    description: "وجود آثار زيت حول غطاء الصمامات نتيجة جفاف الجوان.",
    severity: "low",
    confidence: 85,
    recommendedAction: "تغيير جوان غطاء الصمامات ومراقبة مستوى الزيت دورياً.",
    estimatedCost: "200 - 450 جنيه",
    recommendations: [
      "قياس مستوى الزيت أسبوعياً",
      "غسل المحرك لتحديد مكان التسريب",
      "شراء جوان غطاء صمامات أصلي"
    ],
    urgency: "غير عاجل"
  }
];

// ─── Helper: استدعاء الـ Backend API ─────────────────
async function callProxyAPI(endpoint: string, body: object, userToken?: string): Promise<any> {
  let token = userToken;
  if (!token) {
    const currentUser = firebaseAuth.getCurrentUser();
    if (currentUser && typeof currentUser.getIdToken === 'function') {
      token = await currentUser.getIdToken();
    }
  }

  if (isProduction && !token) {
    throw new Error('مطلوب تسجيل الدخول أولاً لاستخدام هذه الميزة.');
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'خطأ في الاتصال بالسيرفر' }));
    throw new Error(error.error || `Server error: ${response.status}`);
  }

  return response.json();
}

// ─── تشخيص من صورة ──────────────────────────────────
export async function diagnoseFromImage(
  imageBase64: string,
  carInfo?: string,
  userToken?: string
): Promise<DiagnosisResult> {
  // وضع Mock للتطوير فقط
  if (isGeminiMock) {
    console.warn('⚠️ Gemini Mock Mode — للتطوير فقط');
    await new Promise(resolve => setTimeout(resolve, 2000));
    return mockDiagnoseResults[0];
  }

  const data = await callProxyAPI('/api/diagnose/image', { imageBase64, carInfo }, userToken);
  if (!data.success) throw new Error(data.error);
  return data.result;
}

// ─── تشخيص من صوت ────────────────────────────────────
export async function diagnoseFromAudio(
  audioBase64: string,
  mimeType: string = 'audio/webm',
  carInfo?: string,
  userToken?: string
): Promise<DiagnosisResult> {
  if (isGeminiMock) {
    console.warn('⚠️ Gemini Mock Mode — للتطوير فقط');
    await new Promise(resolve => setTimeout(resolve, 2000));
    return mockDiagnoseResults[0];
  }

  const data = await callProxyAPI('/api/diagnose/audio', { audioBase64, mimeType, carInfo }, userToken);
  if (!data.success) throw new Error(data.error);
  return data.result;
}

// ─── تشخيص من نص ────────────────────────────────────
export async function diagnoseFromText(
  description: string,
  carInfo?: string,
  userToken?: string
): Promise<DiagnosisResult> {
  if (isGeminiMock) {
    console.warn('⚠️ Gemini Mock Mode — للتطوير فقط');
    await new Promise(resolve => setTimeout(resolve, 1500));
    const query = description.toLowerCase();
    if (query.includes('فرامل') || query.includes('صرصرة')) return mockDiagnoseResults[0];
    if (query.includes('بطارية') || query.includes('كهرباء')) return mockDiagnoseResults[1];
    if (query.includes('زيت') || query.includes('تسريب')) return mockDiagnoseResults[2];
    return mockDiagnoseResults[Math.floor(Math.random() * mockDiagnoseResults.length)];
  }

  const data = await callProxyAPI('/api/diagnose/text', { description, carInfo }, userToken);
  if (!data.success) throw new Error(data.error);
  return data.result;
}

// ─── المساعد الذكي (Chat) ───────────────────────────
export async function chatWithAssistant(
  messages: { role: 'user' | 'model'; text: string }[],
  carInfo?: string,
  userToken?: string
): Promise<string> {
  if (isGeminiMock) {
    console.warn('⚠️ Gemini Mock Mode — للتطوير فقط');
    await new Promise(resolve => setTimeout(resolve, 1000));
    const lastMsg = messages[messages.length - 1]?.text?.toLowerCase() || '';
    if (lastMsg.includes('زيت')) return 'تغيير زيت المحرك يُنصح كل 5,000–10,000 كم. السعر في مصر 600–1800 جنيه حسب نوع الزيت.';
    if (lastMsg.includes('فرامل') || lastMsg.includes('تيل')) return 'تيل الفرامل من أهم عناصر الأمان. إذا سمعت صرير فحصه فوراً. التكلفة من 350 إلى 1800 جنيه.';
    if (lastMsg.includes('حرارة') || lastMsg.includes('سخونة')) return '⚠️ ارتفاع حرارة المحرك حرج! أوقف السيارة فوراً في مكان آمن ولا تفتح الراديتر وهو ساخن.';
    return 'أهلاً! أنا سوبر هيرو 🚗⚡ كيف أساعدك في سيارتك اليوم؟';
  }

  const data = await callProxyAPI('/api/chat', { messages, carInfo }, userToken);
  if (!data.success) throw new Error(data.error);
  return data.reply;
}

// ─── Types ───────────────────────────────────────────
export interface DiagnosisResult {
  issue:             string;
  description:       string;
  severity:          'critical' | 'high' | 'medium' | 'low';
  confidence:        number;
  recommendedAction: string;
  estimatedCost:     string;
  recommendations:   string[];
  urgency:           string;
}
