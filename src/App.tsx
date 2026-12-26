import { useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { HomePage } from '@/sections/HomePage';
import { DiagnosisPage } from '@/sections/DiagnosisPage';
import { CarDatabasePage } from '@/sections/CarDatabasePage';
import { MaintenancePage } from '@/sections/MaintenancePage';
import { ServiceCentersPage } from '@/sections/ServiceCentersPage';
import { EducationPage } from '@/sections/EducationPage';
import { ChatPage } from '@/sections/ChatPage';
import { SettingsPage } from '@/sections/SettingsPage';
import { AuthPage } from '@/sections/AuthPage';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/lib/utils';
import type { AppPage } from '@/types';
import './App.css';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [showChat, setShowChat] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  
  const { isAuthenticated, loading, loginAsGuest } = useAuth();
  const { language, toggleLanguage, t, isRTL } = useLanguage();

  const renderPage = () => {
    if (showAuth && !isAuthenticated) {
      return <AuthPage onBack={() => setShowAuth(false)} />;
    }

    if (showSettings) {
      return (
        <SettingsPage 
          language={language} 
          onToggleLanguage={toggleLanguage}
          onBack={() => setShowSettings(false)}
        />
      );
    }

    switch (currentPage) {
      case 'home':
        return <HomePage onPageChange={setCurrentPage} t={t} />;
      case 'diagnosis':
        return <DiagnosisPage t={t} />;
      case 'car-database':
        return <CarDatabasePage t={t} />;
      case 'maintenance':
        return <MaintenancePage t={t} />;
      case 'service-centers':
        return <ServiceCentersPage t={t} />;
      case 'education':
        return <EducationPage t={t} />;
      default:
        return <HomePage onPageChange={setCurrentPage} t={t} />;
    }
  };

  // Show loading
  if (loading) {
    return (
      <div className="mobile-container flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#d4a017]/30 border-t-[#d4a017] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    if (showAuth) {
      return (
        <div className={cn('mobile-container', isRTL ? 'rtl' : 'ltr')} dir={isRTL ? 'rtl' : 'ltr'}>
          <AuthPage onBack={() => setShowAuth(false)} />
        </div>
      );
    }

    // Show welcome screen with login button
    return (
      <div className={cn('mobile-container', isRTL ? 'rtl' : 'ltr')} dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="min-h-screen flex flex-col items-center justify-center px-6">
          {/* Logo */}
          <div className="w-32 h-32 rounded-3xl gold-gradient flex items-center justify-center mb-6 animate-float">
            <span className="text-[#1a2744] font-bold text-6xl">S</span>
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-2 text-center">
            البطل الخارق
            <br />
            <span className="gold-text">في سيارتك</span>
          </h1>
          
          <p className="text-white/50 text-center mb-8 max-w-[280px]">
            اكتشف مشاكل سيارتك بذكاء، وصانها باحترافية
          </p>
          
          {/* Features */}
          <div className="w-full space-y-3 mb-8">
            <div className="feature-card p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <div className="text-right">
                <h4 className="text-white font-medium">تشخيص ذكي</h4>
                <p className="text-white/50 text-xs">صور أو سجل أو اكتب المشكلة</p>
              </div>
            </div>
            
            <div className="feature-card p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <span className="text-2xl">🚗</span>
              </div>
              <div className="text-right">
                <h4 className="text-white font-medium">قاعدة بيانات السيارات</h4>
                <p className="text-white/50 text-xs">مواصفات ومشاكل شائعة</p>
              </div>
            </div>
            
            <div className="feature-card p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <span className="text-2xl">🔔</span>
              </div>
              <div className="text-right">
                <h4 className="text-white font-medium">تذكيرات ذكية</h4>
                <p className="text-white/50 text-xs">لا تفوت مواعيد الصيانة</p>
              </div>
            </div>
          </div>
          
          {/* Buttons */}
          <div className="w-full space-y-3">
            <button 
              onClick={() => setShowAuth(true)}
              className="w-full btn-primary py-4 text-lg"
            >
              تسجيل الدخول
            </button>
            
            <button 
              onClick={() => setShowAuth(true)}
              className="w-full btn-secondary py-4"
            >
              إنشاء حساب جديد
            </button>
            
            {import.meta.env.VITE_APP_ENV !== 'production' && (
              <button 
                onClick={() => loginAsGuest()}
                className="w-full text-white/40 text-sm py-2 hover:text-white/60 transition-colors"
              >
                الدخول كضيف
              </button>
            )}
          </div>
          
          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-white/20 text-xs">
              © 2026 Super Hero In Your Car - مصر
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        'mobile-container',
        isRTL ? 'rtl' : 'ltr'
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Main Content */}
      {!showChat ? (
        <>
          <Header
            t={t}
            language={language}
            onToggleLanguage={toggleLanguage}
            onOpenChat={() => setShowChat(true)}
            onOpenNotifications={() => setShowNotifications(true)}
            onOpenSettings={() => setShowSettings(true)}
            notificationCount={3}
          />
          
          <main className="flex-1 overflow-y-auto hide-scrollbar">
            {renderPage()}
          </main>

          {!showSettings && (
            <BottomNav
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              t={t}
            />
          )}
        </>
      ) : (
        <ChatPage t={t} onClose={() => setShowChat(false)} />
      )}

      {/* Notifications Modal */}
      {showNotifications && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          onClick={() => setShowNotifications(false)}
        >
          <div 
            className={cn(
              'absolute top-0 h-full w-80 bg-[#1a2744] shadow-2xl animate-slide-up',
              isRTL ? 'right-0' : 'left-0'
            )}
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-bold">الإشعارات</h3>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="p-2 rounded-lg hover:bg-white/10"
                >
                  <span className="text-white/60">✕</span>
                </button>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="feature-card p-3 border-l-4 border-l-[#d4a017]">
                <p className="text-white text-sm">موعد تغيير زيت المحرك قريب</p>
                <p className="text-white/50 text-xs mt-1">منذ 2 ساعة</p>
              </div>
              <div className="feature-card p-3 border-l-4 border-l-orange-400">
                <p className="text-white text-sm">فحص الفرامل متأخر</p>
                <p className="text-white/50 text-xs mt-1">منذ يوم</p>
              </div>
              <div className="feature-card p-3 border-l-4 border-l-emerald-400">
                <p className="text-white text-sm">تم إضافة سيارة جديدة</p>
                <p className="text-white/50 text-xs mt-1">منذ 3 أيام</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
