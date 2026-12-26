import { useState } from 'react';
import { Mail, Lock, User, Phone, Eye, EyeOff, ChevronLeft, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface AuthPageProps {
  onBack?: () => void;
}

type AuthMode = 'login' | 'register';

export function AuthPage({ onBack }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  
  const { login, register, loginWithGoogle, loginAsGuest } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (mode === 'register') {
        // Validation
        if (!fullName.trim()) {
          setError('الاسم الكامل مطلوب');
          setLoading(false);
          return;
        }
        if (!phone.trim()) {
          setError('رقم الهاتف مطلوب');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('كلمات المرور غير متطابقة');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
          setLoading(false);
          return;
        }
        if (!agreeTerms) {
          setError('يجب الموافقة على شروط الاستخدام');
          setLoading(false);
          return;
        }
        
        const result = await register(email, password, fullName);
        if (!result.success) {
          setError(result.error || 'حدث خطأ أثناء التسجيل');
        }
      } else {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    }
    
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    
    try {
      const result = await loginWithGoogle();
      if (!result.success) {
        setError(result.error || 'حدث خطأ أثناء تسجيل الدخول');
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    }
    
    setLoading(false);
  };

  // Format phone number for Egypt
  const formatPhone = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.startsWith('20') && cleaned.length > 2) {
      return '+' + cleaned;
    }
    if (cleaned.startsWith('01')) {
      return '+20' + cleaned;
    }
    return cleaned;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setPhone(formatted);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a2744] to-[#0f1729] flex flex-col">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between">
          {onBack && (
            <button 
              onClick={onBack}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <ChevronLeft size={24} className="text-white/70" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
              <span className="text-[#1a2744] font-bold text-lg">S</span>
            </div>
            <span className="text-white font-bold text-sm hidden sm:block">البطل الخارق في سيارتك</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 flex flex-col justify-center py-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 rounded-2xl gold-gradient flex items-center justify-center mx-auto mb-4">
            <span className="text-[#1a2744] font-bold text-5xl">S</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
          </h1>
          <p className="text-white/50 text-sm">
            {mode === 'login' 
              ? 'أهلاً بعودتك! سجل دخولك للمتابعة' 
              : 'أنشئ حسابك وابدأ رحلتك معنا'}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name - Register only */}
          {mode === 'register' && (
            <div className="animate-slide-up">
              <label className="text-white/70 text-sm mb-2 block">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="أحمد محمد"
                  className="input-field pr-12"
                  dir="rtl"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className={cn(mode === 'register' && 'animate-slide-up')} style={{ animationDelay: '0.1s' }}>
            <label className="text-white/70 text-sm mb-2 block">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ahmed@email.com"
                className="input-field pr-12"
                dir="ltr"
                required
              />
            </div>
          </div>

          {/* Phone - Register only */}
          {mode === 'register' && (
            <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <label className="text-white/70 text-sm mb-2 block">رقم الهاتف</label>
              <div className="relative">
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <div className="flex gap-2">
                  <div className="w-20 flex-shrink-0">
                    <div className="input-field flex items-center justify-center gap-1 text-white/70 text-sm h-full">
                      <img src="https://flagcdn.com/w20/eg.png" alt="EG" className="w-5 h-4" />
                      <span dir="ltr">+20</span>
                    </div>
                  </div>
                  <input
                    type="tel"
                    value={phone.replace('+20', '')}
                    onChange={handlePhoneChange}
                    placeholder="123 456 7890"
                    className="input-field flex-1"
                    dir="ltr"
                  />
                </div>
              </div>
              <p className="text-white/40 text-xs mt-1">سنرسل لك رمز التحقق على هذا الرقم</p>
            </div>
          )}

          {/* Password */}
          <div className={cn(mode === 'register' && 'animate-slide-up')} style={{ animationDelay: '0.3s' }}>
            <label className="text-white/70 text-sm mb-2 block">
              {mode === 'register' ? 'كلمة المرور' : 'كلمة المرور'}
            </label>
            <div className="relative">
              <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field pr-12"
                dir="ltr"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {mode === 'register' && (
              <p className="text-white/40 text-xs mt-1">8 أحرف على الأقل مع رقم ورمز خاص</p>
            )}
          </div>

          {/* Confirm Password - Register only */}
          {mode === 'register' && (
            <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <label className="text-white/70 text-sm mb-2 block">تأكيد كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pr-12"
                  dir="ltr"
                />
              </div>
            </div>
          )}

          {/* Terms - Register only */}
          {mode === 'register' && (
            <div className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-5 h-5 rounded-lg border-white/20 bg-white/5 checked:bg-[#d4a017] accent-[#d4a017]"
                />
                <span className="text-white/60 text-sm">
                  أوافق على <button type="button" className="text-[#d4a017]">شروط الاستخدام</button> و <button type="button" className="text-[#d4a017]">سياسة الخصوصية</button>
                </span>
              </label>
            </div>
          )}

          {/* Submit */}
          <div className={cn(mode === 'register' && 'animate-slide-up')} style={{ animationDelay: '0.6s' }}>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 py-4"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-[#1a2744] border-t-transparent rounded-full animate-spin" />
              ) : (
                mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'
              )}
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-white/40 text-sm">أو</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Google Login */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full feature-card p-4 flex items-center justify-center gap-3 touch-feedback disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          <span className="text-white text-sm">المتابعة مع Google</span>
        </button>

        {/* Guest Login */}
        {import.meta.env.VITE_APP_ENV !== 'production' && (
          <button
            type="button"
            onClick={() => loginAsGuest()}
            className="w-full mt-3 feature-card p-4 flex items-center justify-center gap-3 touch-feedback"
          >
            <Globe size={20} className="text-white/60" />
            <span className="text-white/60 text-sm">الدخول كضيف</span>
          </button>
        )}

        {/* Toggle Mode */}
        <div className="text-center mt-6">
          <p className="text-white/60 text-sm">
            {mode === 'login' ? (
              <>
                ليس لديك حساب؟{' '}
                <button 
                  onClick={() => { setMode('register'); setError(''); }}
                  className="text-[#d4a017] font-medium"
                >
                  إنشاء حساب
                </button>
              </>
            ) : (
              <>
                لديك حساب بالفعل؟{' '}
                <button 
                  onClick={() => { setMode('login'); setError(''); }}
                  className="text-[#d4a017] font-medium"
                >
                  تسجيل الدخول
                </button>
              </>
            )}
          </p>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 pb-4">
          <p className="text-white/30 text-xs">
            بتسجيل الدخول، أنت توافق على شروط الاستخدام وسياسة الخصوصية
          </p>
          <p className="text-white/20 text-xs mt-2">
            © 2026 Super Hero In Your Car - مصر
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
