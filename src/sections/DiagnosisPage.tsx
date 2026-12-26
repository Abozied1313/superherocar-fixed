import { useState, useRef, useCallback } from 'react';
import { Camera, Mic, Keyboard, CheckCircle, AlertTriangle,
         AlertOctagon, RefreshCw, Sparkles, MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { diagnoseFromImage, diagnoseFromText, diagnoseFromAudio, type DiagnosisResult } from '@/config/gemini';
import { diagnosisService } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';

interface Props { t: (key: string) => string; }

type Tab = 'camera' | 'sound' | 'text';

const SEVERITY_CONFIG = {
  critical: { label: 'حرج', color: 'text-red-400',    bg: 'bg-red-500/20',    icon: AlertOctagon,  border: 'border-red-500/30' },
  high:     { label: 'عالي', color: 'text-orange-400', bg: 'bg-orange-500/20', icon: AlertTriangle, border: 'border-orange-500/30' },
  medium:   { label: 'متوسط', color: 'text-yellow-400', bg: 'bg-yellow-500/20', icon: AlertTriangle, border: 'border-yellow-500/30' },
  low:      { label: 'منخفض', color: 'text-emerald-400', bg: 'bg-emerald-500/20', icon: CheckCircle, border: 'border-emerald-500/30' },
};

export function DiagnosisPage({ t: _t }: Props) {
  const { user }                     = useAuth();
  const [activeTab, setActiveTab]    = useState<Tab>('camera');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult]          = useState<DiagnosisResult | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [textInput, setTextInput]    = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError]            = useState<string | null>(null);
  const fileInputRef                 = useRef<HTMLInputElement>(null);
  const mediaRecorderRef             = useRef<MediaRecorder | null>(null);

  // ─── Camera: capture photo ──────────────────────
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setCapturedImage(base64);
      await runImageDiagnosis(base64);
    };
    reader.readAsDataURL(file);
  }, []);

  const runImageDiagnosis = async (base64: string) => {
    setIsAnalyzing(true);
    setResult(null);
    try {
      const res = await diagnoseFromImage(base64);
      setResult(res);
      if (user) await diagnosisService.saveDiagnosis(user.uid, { ...res, type: 'camera' });
    } catch (e: any) {
      setError(e.message ?? 'فشل التحليل — تأكد من الـ API Key');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ─── Text: diagnose from description ────────────
  const handleTextDiagnosis = async () => {
    if (!textInput.trim()) return;
    setIsAnalyzing(true);
    setResult(null);
    setError(null);
    try {
      const res = await diagnoseFromText(textInput);
      setResult(res);
      if (user) await diagnosisService.saveDiagnosis(user.uid, { ...res, type: 'text', description: textInput });
    } catch (e: any) {
      setError(e.message ?? 'فشل التحليل');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ─── Sound: record audio ─────────────────────────
  const handleRecordToggle = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr     = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];
        mr.ondataavailable = e => chunks.push(e.data);
        mr.onstop = async () => {
          stream.getTracks().forEach(t => t.stop());
          setIsAnalyzing(true);
          setError(null);
          try {
            const mimeType = mr.mimeType || 'audio/webm';
            const blob = new Blob(chunks, { type: mimeType });
            const reader = new FileReader();
            reader.onloadend = async () => {
              try {
                const audioBase64 = reader.result as string;
                const res = await diagnoseFromAudio(audioBase64, mimeType);
                setResult(res);
                if (user) await diagnosisService.saveDiagnosis(user.uid, { ...res, type: 'sound' });
              } catch (e: any) {
                setError(e.message ?? 'فشل تحليل الصوت');
              } finally {
                setIsAnalyzing(false);
              }
            };
            reader.readAsDataURL(blob);
          } catch (e: any) {
            setError(e.message ?? 'فشل قراءة التسجيل الصوتي');
            setIsAnalyzing(false);
          }
        };
        mr.start();
        mediaRecorderRef.current = mr;
        setIsRecording(true);
        // وقف التسجيل تلقائياً بعد 10 ثواني
        setTimeout(() => { if (mr.state === 'recording') mr.stop(); setIsRecording(false); }, 10000);
      } catch {
        setError('تعذّر الوصول للميكروفون — تأكد من الصلاحيات');
      }
    }
  };

  const reset = () => { setResult(null); setCapturedImage(null); setTextInput(''); setError(null); };

  // ─── Render Result ───────────────────────────────
  if (isAnalyzing) return <_LoadingView />;
  if (result) return (
    <_ResultView
      result={result}
      image={capturedImage}
      onReset={reset}
    />
  );

  // ─── Main UI ─────────────────────────────────────
  return (
    <div className="p-4 space-y-4">
      <div>
        <h2 className="text-white font-bold text-xl">تشخيص السيارة</h2>
        <p className="text-white/50 text-sm mt-1">اختر طريقة التشخيص</p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {([
          { id: 'camera', icon: Camera, label: 'كاميرا' },
          { id: 'sound',  icon: Mic,    label: 'صوت'    },
          { id: 'text',   icon: Keyboard, label: 'نص'   },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex flex-col items-center gap-2 p-3 rounded-xl border transition-all',
              activeTab === tab.id
                ? 'bg-[#d4a017]/20 border-[#d4a017] text-[#d4a017]'
                : 'bg-white/5 border-white/10 text-white/60',
            )}
          >
            <tab.icon size={22} />
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-3">
          <p className="text-red-400 text-sm text-center">⚠️ {error}</p>
        </div>
      )}

      {/* Camera Tab */}
      {activeTab === 'camera' && (
        <div className="space-y-3">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-[#d4a017]/50 hover:bg-white/5 transition-all"
          >
            {capturedImage
              ? <img src={capturedImage} className="w-full rounded-xl max-h-48 object-cover" alt="captured" />
              : <>
                  <Camera size={40} className="text-white/30" />
                  <p className="text-white/50 text-sm text-center">اضغط لالتقاط صورة<br/>أو اختر من المعرض</p>
                </>
            }
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment"
            className="hidden" onChange={handleFileChange} />
          {capturedImage && (
            <button onClick={() => runImageDiagnosis(capturedImage)}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2">
              <Sparkles size={18} /> تحليل الصورة بالذكاء الاصطناعي
            </button>
          )}
        </div>
      )}

      {/* Sound Tab */}
      {activeTab === 'sound' && (
        <div className="flex flex-col items-center gap-4 py-6">
          <button
            onClick={handleRecordToggle}
            className={cn(
              'w-24 h-24 rounded-full flex items-center justify-center transition-all',
              isRecording
                ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50'
                : 'bg-[#d4a017] hover:bg-[#d4a017]/80',
            )}
          >
            <Mic size={40} className="text-white" />
          </button>
          <p className="text-white/60 text-sm text-center">
            {isRecording ? '🔴 جاري التسجيل... اضغط للإيقاف' : 'اضغط وسجّل صوت المشكلة'}
          </p>
          {isRecording && (
            <p className="text-white/40 text-xs">يتوقف تلقائياً بعد 10 ثواني</p>
          )}
        </div>
      )}

      {/* Text Tab */}
      {activeTab === 'text' && (
        <div className="space-y-3">
          <textarea
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            placeholder="اكتب وصف المشكلة... مثال: صوت طقطقة من الأمام عند الانعطاف، ضوء أصفر على اللوحة، رجّة عند الفرملة..."
            className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm resize-none focus:outline-none focus:border-[#d4a017]/50 placeholder:text-white/30"
            dir="rtl"
          />
          <button
            onClick={handleTextDiagnosis}
            disabled={!textInput.trim()}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Sparkles size={18} /> تشخيص بالذكاء الاصطناعي
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Loading Screen ───────────────────────────────────
function _LoadingView() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-8">
      <div className="relative">
        <div className="w-24 h-24 rounded-full border-4 border-[#d4a017]/20 border-t-[#d4a017] animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-4xl">🔍</div>
      </div>
      <div className="text-center">
        <p className="text-white font-bold text-lg">جاري التحليل...</p>
        <p className="text-white/50 text-sm mt-1">الذكاء الاصطناعي يفحص سيارتك</p>
      </div>
      <div className="w-full space-y-2">
        {['رفع البيانات', 'تحليل المشكلة', 'توليد التقرير'].map((step, i) => (
          <div key={step} className="flex items-center gap-3">
            <Loader2 size={14} className="text-[#d4a017] animate-spin" style={{ animationDelay: `${i * 0.3}s` }} />
            <span className="text-white/50 text-sm">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Result Screen ────────────────────────────────────
function _ResultView({ result, image, onReset }: {
  result: DiagnosisResult;
  image: string | null;
  onReset: () => void;
}) {
  const cfg = SEVERITY_CONFIG[result.severity] ?? SEVERITY_CONFIG.medium;
  const Icon = cfg.icon;

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-white font-bold text-xl">نتيجة التشخيص</h2>
        <button onClick={onReset} className="p-2 rounded-lg bg-white/10">
          <RefreshCw size={18} className="text-white/70" />
        </button>
      </div>

      {/* Image thumbnail */}
      {image && (
        <img src={image} alt="diagnosed" className="w-full h-32 object-cover rounded-xl" />
      )}

      {/* Severity card */}
      <div className={cn('p-4 rounded-2xl border', cfg.bg, cfg.border)}>
        <div className="flex items-start gap-3">
          <Icon size={24} className={cfg.color} />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <p className={cn('font-bold text-base', cfg.color)}>{result.issue}</p>
              <span className={cn('text-xs font-bold px-2 py-1 rounded-full', cfg.bg, cfg.color)}>
                {cfg.label}
              </span>
            </div>
            <p className="text-white/70 text-sm mt-1 leading-relaxed">{result.description}</p>
          </div>
        </div>

        {/* Confidence bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-white/50">دقة التشخيص</span>
            <span className={cfg.color}>{result.confidence}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', cfg.color.replace('text-', 'bg-'))}
              style={{ width: `${result.confidence}%` }}
            />
          </div>
        </div>
      </div>

      {/* Cost + Urgency */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-xl p-3">
          <p className="text-white/50 text-xs">التكلفة المتوقعة</p>
          <p className="text-[#d4a017] font-bold mt-1">{result.estimatedCost}</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-3">
          <p className="text-white/50 text-xs">الاستعجال</p>
          <p className="text-white font-bold mt-1 text-sm">{result.urgency}</p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <p className="text-white font-bold mb-3">💡 التوصيات</p>
        <div className="space-y-2">
          {result.recommendations.map((rec, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="w-5 h-5 bg-[#d4a017]/20 rounded-full flex items-center justify-center text-[#d4a017] text-xs font-bold flex-shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-white/70 text-sm leading-relaxed">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ⚠️ Disclaimer — مطلوب قانونياً */}
      <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3">
        <span className="text-yellow-400 text-lg flex-shrink-0">⚠️</span>
        <p className="text-yellow-300/80 text-xs leading-relaxed" dir="rtl">
          <strong>تنبيه مهم:</strong> هذا تشخيص تقديري بالذكاء الاصطناعي وليس بديلاً عن فحص فني متخصص.
          لا تتخذ قرارات الأمان استناداً إليه وحده — راجع ميكانيكي معتمد للتشخيص النهائي.
        </p>
      </div>

      {/* Action buttons */}
      <button className="w-full btn-primary py-3 flex items-center justify-center gap-2">
        <MapPin size={18} /> احجز مركز خدمة قريب
      </button>
      <button onClick={onReset}
        className="w-full bg-white/10 text-white/70 py-3 rounded-xl text-sm font-medium">
        تشخيص جديد
      </button>
    </div>
  );
}
