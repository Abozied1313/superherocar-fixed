import { useState, useCallback } from 'react';
import type { Language } from '@/types';

interface Translations {
  [key: string]: {
    ar: string;
    en: string;
  };
}

export const translations: Translations = {
  appName: {
    ar: 'البطل الخارق في سيارتك',
    en: 'Super Hero In Your Car'
  },
  welcome: {
    ar: 'مرحباً بك!',
    en: 'Welcome!'
  },
  home: {
    ar: 'الرئيسية',
    en: 'Home'
  },
  diagnosis: {
    ar: 'التشخيص',
    en: 'Diagnosis'
  },
  carDatabase: {
    ar: 'قاعدة البيانات',
    en: 'Car Database'
  },
  maintenance: {
    ar: 'الصيانة',
    en: 'Maintenance'
  },
  serviceCenters: {
    ar: 'مراكز الخدمة',
    en: 'Service Centers'
  },
  education: {
    ar: 'التعليم',
    en: 'Education'
  },
  profile: {
    ar: 'الملف الشخصي',
    en: 'Profile'
  },
  chat: {
    ar: 'المساعد',
    en: 'Assistant'
  },
  smartDiagnosis: {
    ar: 'التشخيص الذكي',
    en: 'Smart Diagnosis'
  },
  smartDiagnosisDesc: {
    ar: 'صور المشكلة أو سجل الصوت للحصول على تشخيص فوري',
    en: 'Take a photo or record sound for instant diagnosis'
  },
  carInfo: {
    ar: 'معلومات السيارات',
    en: 'Car Information'
  },
  carInfoDesc: {
    ar: 'اكتشف مواصفات ومشاكل السيارات الشائعة',
    en: 'Discover specs and common car issues'
  },
  maintenanceTracking: {
    ar: 'تتبع الصيانة',
    en: 'Maintenance Tracking'
  },
  maintenanceTrackingDesc: {
    ar: 'سجل صياناتك واحصل على تذكيرات ذكية',
    en: 'Track maintenance and get smart reminders'
  },
  findServiceCenters: {
    ar: 'ابحث عن مراكز الخدمة',
    en: 'Find Service Centers'
  },
  findServiceCentersDesc: {
    ar: 'اكتشف أفضل مراكز الخدمة القريبة منك',
    en: 'Discover the best service centers near you'
  },
  learnAndDrive: {
    ar: 'تعلم واقتدِ',
    en: 'Learn & Drive'
  },
  learnAndDriveDesc: {
    ar: 'فيديوهات تعليمية ونصائح للقيادة الآمنة',
    en: 'Educational videos and safe driving tips'
  },
  startDiagnosis: {
    ar: 'ابدأ التشخيص',
    en: 'Start Diagnosis'
  },
  takePhoto: {
    ar: 'التقاط صورة',
    en: 'Take Photo'
  },
  recordSound: {
    ar: 'تسجيل صوت',
    en: 'Record Sound'
  },
  typeSymptoms: {
    ar: 'اكتب الأعراض',
    en: 'Type Symptoms'
  },
  searchCars: {
    ar: 'ابحث عن سيارة',
    en: 'Search Cars'
  },
  brand: {
    ar: 'الماركة',
    en: 'Brand'
  },
  model: {
    ar: 'الموديل',
    en: 'Model'
  },
  year: {
    ar: 'السنة',
    en: 'Year'
  },
  engine: {
    ar: 'المحرك',
    en: 'Engine'
  },
  commonIssues: {
    ar: 'المشاكل الشائعة',
    en: 'Common Issues'
  },
  addRecord: {
    ar: 'إضافة سجل',
    en: 'Add Record'
  },
  history: {
    ar: 'السجل',
    en: 'History'
  },
  reminders: {
    ar: 'التذكيرات',
    en: 'Reminders'
  },
  upcoming: {
    ar: 'القادمة',
    en: 'Upcoming'
  },
  map: {
    ar: 'الخريطة',
    en: 'Map'
  },
  list: {
    ar: 'القائمة',
    en: 'List'
  },
  videos: {
    ar: 'الفيديوهات',
    en: 'Videos'
  },
  trafficLaws: {
    ar: 'قوانين المرور',
    en: 'Traffic Laws'
  },
  drivingTest: {
    ar: 'اختبار القيادة',
    en: 'Driving Test'
  },
  settings: {
    ar: 'الإعدادات',
    en: 'Settings'
  },
  language: {
    ar: 'اللغة',
    en: 'Language'
  },
  notifications: {
    ar: 'الإشعارات',
    en: 'Notifications'
  },
  about: {
    ar: 'عن التطبيق',
    en: 'About'
  },
  logout: {
    ar: 'تسجيل الخروج',
    en: 'Logout'
  },
  login: {
    ar: 'تسجيل الدخول',
    en: 'Login'
  },
  signup: {
    ar: 'إنشاء حساب',
    en: 'Sign Up'
  },
  email: {
    ar: 'البريد الإلكتروني',
    en: 'Email'
  },
  password: {
    ar: 'كلمة المرور',
    en: 'Password'
  },
  forgotPassword: {
    ar: 'نسيت كلمة المرور؟',
    en: 'Forgot Password?'
  },
  dontHaveAccount: {
    ar: 'ليس لديك حساب؟',
    en: "Don't have an account?"
  },
  alreadyHaveAccount: {
    ar: 'لديك حساب بالفعل؟',
    en: 'Already have an account?'
  },
  or: {
    ar: 'أو',
    en: 'Or'
  },
  continueWithGoogle: {
    ar: 'المتابعة مع Google',
    en: 'Continue with Google'
  },
  continueAsGuest: {
    ar: 'المتابعة كضيف',
    en: 'Continue as Guest'
  },
  skip: {
    ar: 'تخطي',
    en: 'Skip'
  },
  next: {
    ar: 'التالي',
    en: 'Next'
  },
  back: {
    ar: 'رجوع',
    en: 'Back'
  },
  save: {
    ar: 'حفظ',
    en: 'Save'
  },
  cancel: {
    ar: 'إلغاء',
    en: 'Cancel'
  },
  delete: {
    ar: 'حذف',
    en: 'Delete'
  },
  edit: {
    ar: 'تعديل',
    en: 'Edit'
  },
  close: {
    ar: 'إغلاق',
    en: 'Close'
  },
  confirm: {
    ar: 'تأكيد',
    en: 'Confirm'
  },
  success: {
    ar: 'نجاح',
    en: 'Success'
  },
  error: {
    ar: 'خطأ',
    en: 'Error'
  },
  loading: {
    ar: 'جاري التحميل...',
    en: 'Loading...'
  },
  noData: {
    ar: 'لا توجد بيانات',
    en: 'No data available'
  },
  tryAgain: {
    ar: 'حاول مرة أخرى',
    en: 'Try Again'
  },
  aiAssistant: {
    ar: 'المساعد الذكي',
    en: 'AI Assistant'
  },
  typeMessage: {
    ar: 'اكتب رسالتك...',
    en: 'Type your message...'
  },
  send: {
    ar: 'إرسال',
    en: 'Send'
  },
  disclaimer: {
    ar: 'التشخيص للإرشاد فقط. استشر ميكانيكي متخصص للتأكد.',
    en: 'Diagnosis is for guidance only. Consult a professional mechanic for confirmation.'
  }
};

export function useLanguage() {
  const [language, setLanguage] = useState<Language>('ar');

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === 'ar' ? 'en' : 'ar');
  }, []);

  const setLang = useCallback((lang: Language) => {
    setLanguage(lang);
  }, []);

  const t = useCallback((key: string): string => {
    return translations[key]?.[language] || key;
  }, [language]);

  const isRTL = language === 'ar';

  return {
    language,
    toggleLanguage,
    setLang,
    t,
    isRTL
  };
}

export default useLanguage;
