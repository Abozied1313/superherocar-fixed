import { useEffect, useState } from 'react';
import { 
  ChevronLeft, 
  User, 
  Car, 
  Bell, 
  Globe, 
  Moon, 
  Shield, 
  HelpCircle, 
  Info, 
  LogOut,
  ChevronLeft as ChevronLeftIcon,
  Camera,
  Mail,
  Phone,
  MapPin,
  Edit3,
  Check,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { carService } from '@/config/firebase';
import type { Language } from '@/types';

interface SettingsPageProps {
  language: Language;
  onToggleLanguage: () => void;
  onBack: () => void;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  avatar: string;
}

interface CarInfo {
  id: string;
  brand: string;
  model: string;
  year: number;
  plateNumber: string;
  mileage: number;
  color: string;
}

export function SettingsPage({ language, onToggleLanguage, onBack }: SettingsPageProps) {
  const { user, logout, deleteAccount } = useAuth();
  const [activeSection, setActiveSection] = useState<'main' | 'profile' | 'cars' | 'notifications' | 'privacy' | 'about' | 'data-safety'>('main');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleConfirmDeleteAccount = async () => {
    setDeleteError(null);
    setIsDeleting(true);
    const result = await deleteAccount();
    setIsDeleting(false);
    if (!result.success) {
      setDeleteError(result.error || 'تعذر حذف الحساب. حاول مجدداً.');
    }
  };

  const [userProfile] = useState<UserProfile>({
    name: user?.displayName || 'أحمد محمد',
    email: user?.email || 'ahmed.mohamed@email.com',
    phone: user?.phone || '+20 123 456 7890',
    location: user?.location || 'القاهرة، مصر',
    avatar: user?.avatar || ''
  });

  const [userCars, setUserCars] = useState<CarInfo[]>([]);
  const [showAddCar, setShowAddCar] = useState(false);
  const [carBrand, setCarBrand] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carYear, setCarYear] = useState(String(new Date().getFullYear()));
  const [carPlate, setCarPlate] = useState('');
  const [carMileage, setCarMileage] = useState('');
  const [carColor, setCarColor] = useState('');
  const [savingCar, setSavingCar] = useState(false);

  useEffect(() => {
    let active = true;
    const loadCars = async () => {
      if (!user?.uid) return;
      const res = await carService.getCars(user.uid);
      if (active && res.success && Array.isArray(res.cars)) {
        setUserCars(res.cars as CarInfo[]);
      }
    };
    loadCars();
    return () => { active = false; };
  }, [user?.uid]);

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid || !carBrand.trim() || !carModel.trim()) return;
    setSavingCar(true);
    const res = await carService.addCar(user.uid, {
      brand: carBrand.trim(),
      model: carModel.trim(),
      year: Number(carYear) || new Date().getFullYear(),
      plateNumber: carPlate.trim(),
      mileage: Number(carMileage) || 0,
      color: carColor.trim() || 'غير محدد',
    });
    setSavingCar(false);
    if (res.success) {
      setCarBrand('');
      setCarModel('');
      setCarPlate('');
      setCarMileage('');
      setCarColor('');
      setShowAddCar(false);
      const updated = await carService.getCars(user.uid);
      if (updated.success && Array.isArray(updated.cars)) {
        setUserCars(updated.cars as CarInfo[]);
      }
    }
  };

  const handleDeleteCar = async (carId: string) => {
    if (!user?.uid) return;
    const res = await carService.deleteCar(user.uid, carId);
    if (res.success) {
      setUserCars(prev => prev.filter(c => c.id !== carId));
    }
  };

  const [notifications, setNotifications] = useState({
    maintenance: true,
    diagnosis: true,
    offers: false,
    updates: true,
    email: false,
    sms: true
  });

  const [darkMode, setDarkMode] = useState(true);

  // Main Settings Menu
  if (activeSection === 'main') {
    return (
      <div className="pb-24 animate-fade-in">
        {/* Header */}
        <div className="px-4 pt-4 pb-6">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} className="text-white/70" />
            </button>
            <h2 className="text-2xl font-bold text-white">الإعدادات</h2>
          </div>
        </div>

        {/* Profile Summary */}
        <div className="px-4 mb-6">
          <div className="feature-card p-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full gold-gradient flex items-center justify-center">
                  <span className="text-[#1a2744] font-bold text-2xl">أ</span>
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#d4a017] flex items-center justify-center">
                  <Camera size={14} className="text-[#1a2744]" />
                </button>
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-lg">{userProfile.name}</h3>
                <p className="text-white/50 text-sm">{userProfile.email}</p>
                <p className="text-[#d4a017] text-xs mt-1">عضو منذ يناير 2024</p>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Menu */}
        <div className="px-4 space-y-2">
          {/* Profile */}
          <button 
            onClick={() => setActiveSection('profile')}
            className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <User size={22} className="text-blue-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">الملف الشخصي</h4>
              <p className="text-white/50 text-xs">تعديل بياناتك الشخصية</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>

          {/* My Cars */}
          <button 
            onClick={() => setActiveSection('cars')}
            className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <Car size={22} className="text-emerald-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">سياراتي</h4>
              <p className="text-white/50 text-xs">{userCars.length} سيارة مسجلة</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>

          {/* Notifications */}
          <button 
            onClick={() => setActiveSection('notifications')}
            className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
          >
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
              <Bell size={22} className="text-orange-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">الإشعارات</h4>
              <p className="text-white/50 text-xs">إدارة إشعارات التطبيق</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>

          {/* Language */}
          <div className="feature-card p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Globe size={22} className="text-purple-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">اللغة</h4>
              <p className="text-white/50 text-xs">{language === 'ar' ? 'العربية' : 'English'}</p>
            </div>
            <button 
              onClick={onToggleLanguage}
              className="px-4 py-2 rounded-lg bg-white/10 text-white text-sm hover:bg-white/20 transition-colors"
            >
              تغيير
            </button>
          </div>

          {/* Dark Mode */}
          <div className="feature-card p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Moon size={22} className="text-indigo-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">الوضع الداكن</h4>
              <p className="text-white/50 text-xs">تفعيل الوضع الداكن</p>
            </div>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={cn(
                'w-14 h-8 rounded-full transition-colors relative',
                darkMode ? 'bg-[#d4a017]' : 'bg-white/20'
              )}
            >
              <div className={cn(
                'w-6 h-6 rounded-full bg-white absolute top-1 transition-all',
                darkMode ? 'right-1' : 'left-1'
              )} />
            </button>
          </div>

          {/* Privacy */}
          <button 
            onClick={() => setActiveSection('privacy')}
            className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
          >
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <Shield size={22} className="text-red-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">الخصوصية والأمان</h4>
              <p className="text-white/50 text-xs">حماية الحساب والبيانات</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>

          {/* Data Safety */}
          <button
            onClick={() => setActiveSection('data-safety')}
            className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
          >
            <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center">
              <Shield size={22} className="text-teal-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">أمان البيانات</h4>
              <p className="text-white/50 text-xs">ما نجمعه وكيف نحميه</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>

          {/* Help */}
          <button className="w-full feature-card p-4 flex items-center gap-4 touch-feedback">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <HelpCircle size={22} className="text-cyan-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">المساعدة والدعم</h4>
              <p className="text-white/50 text-xs">الأسئلة الشائعة وتواصل معنا</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>

          {/* About */}
          <button 
            onClick={() => setActiveSection('about')}
            className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
              <Info size={22} className="text-pink-400" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-white font-medium">عن التطبيق</h4>
              <p className="text-white/50 text-xs">الإصدار 1.0.0</p>
            </div>
            <ChevronLeftIcon size={20} className="text-white/40" />
          </button>
        </div>

        {/* Logout */}
        <div className="px-4 mt-6">
          <button
            onClick={() => logout()}
            className="w-full p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center gap-2 text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <LogOut size={20} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  // Profile Section
  if (activeSection === 'profile') {
    return (
      <div className="pb-24 animate-fade-in">
        <div className="px-4 pt-4 pb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveSection('main')} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} className="text-white/70" />
            </button>
            <h2 className="text-xl font-bold text-white">الملف الشخصي</h2>
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="mr-auto p-2 rounded-xl bg-[#d4a017]/20 text-[#d4a017]"
            >
              {isEditing ? <Check size={20} /> : <Edit3 size={20} />}
            </button>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* Avatar */}
          <div className="text-center mb-6">
            <div className="relative inline-block">
              <div className="w-28 h-28 rounded-full gold-gradient flex items-center justify-center mx-auto">
                <span className="text-[#1a2744] font-bold text-4xl">أ</span>
              </div>
              {isEditing && (
                <button className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-[#d4a017] flex items-center justify-center">
                  <Camera size={18} className="text-[#1a2744]" />
                </button>
              )}
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="text-white/50 text-sm mb-2 block">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input 
                  type="text" 
                  defaultValue={userProfile.name}
                  disabled={!isEditing}
                  className="input-field pr-12 disabled:opacity-50"
                  dir="rtl"
                />
              </div>
            </div>

            <div>
              <label className="text-white/50 text-sm mb-2 block">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input 
                  type="email" 
                  defaultValue={userProfile.email}
                  disabled={!isEditing}
                  className="input-field pr-12 disabled:opacity-50"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="text-white/50 text-sm mb-2 block">رقم الهاتف</label>
              <div className="relative">
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input 
                  type="tel" 
                  defaultValue={userProfile.phone}
                  disabled={!isEditing}
                  className="input-field pr-12 disabled:opacity-50"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="text-white/50 text-sm mb-2 block">الموقع</label>
              <div className="relative">
                <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input 
                  type="text" 
                  defaultValue={userProfile.location}
                  disabled={!isEditing}
                  className="input-field pr-12 disabled:opacity-50"
                  dir="rtl"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Cars Section
  if (activeSection === 'cars') {
    return (
      <div className="pb-24 animate-fade-in">
        <div className="px-4 pt-4 pb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveSection('main')} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} className="text-white/70" />
            </button>
            <h2 className="text-xl font-bold text-white">سياراتي</h2>
            <button
              onClick={() => setShowAddCar(!showAddCar)}
              className="mr-auto w-10 h-10 rounded-xl gold-gradient flex items-center justify-center"
              aria-label="إضافة سيارة"
            >
              <span className="text-[#1a2744] font-bold text-xl">{showAddCar ? '×' : '+'}</span>
            </button>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {showAddCar && (
            <form onSubmit={handleAddCar} className="feature-card p-4 space-y-3">
              <h4 className="text-white font-bold text-sm">إضافة سيارة جديدة</h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={carBrand}
                  onChange={e => setCarBrand(e.target.value)}
                  placeholder="الماركة (مثال: نيسان)"
                  className="input-field text-sm"
                  dir="rtl"
                  required
                />
                <input
                  type="text"
                  value={carModel}
                  onChange={e => setCarModel(e.target.value)}
                  placeholder="الموديل (مثال: صني)"
                  className="input-field text-sm"
                  dir="rtl"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="1990"
                  max="2030"
                  value={carYear}
                  onChange={e => setCarYear(e.target.value)}
                  placeholder="السنة"
                  className="input-field text-sm"
                  dir="ltr"
                  required
                />
                <input
                  type="number"
                  min="0"
                  value={carMileage}
                  onChange={e => setCarMileage(e.target.value)}
                  placeholder="العداد (كم)"
                  className="input-field text-sm"
                  dir="ltr"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={carPlate}
                  onChange={e => setCarPlate(e.target.value)}
                  placeholder="رقم اللوحة (اختياري)"
                  className="input-field text-sm"
                  dir="rtl"
                />
                <input
                  type="text"
                  value={carColor}
                  onChange={e => setCarColor(e.target.value)}
                  placeholder="اللون (اختياري)"
                  className="input-field text-sm"
                  dir="rtl"
                />
              </div>
              <button
                type="submit"
                disabled={savingCar}
                className="w-full btn-primary py-2.5 text-sm disabled:opacity-50"
              >
                {savingCar ? 'جاري الحفظ...' : 'حفظ السيارة'}
              </button>
            </form>
          )}

          {userCars.length === 0 ? (
            <div className="feature-card p-8 text-center">
              <Car size={36} className="text-white/20 mx-auto mb-3" />
              <p className="text-white/70 font-medium mb-1">لا توجد سيارات مسجلة بعد</p>
              <p className="text-white/40 text-xs">اضغط على (+) لإضافة سيارتك</p>
            </div>
          ) : (
            userCars.map((car) => (
              <div key={car.id} className="feature-card p-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center">
                    <Car size={32} className="text-[#d4a017]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold">{car.brand} {car.model}</h4>
                    <p className="text-white/50 text-sm">{car.year} • {car.color || 'غير محدد'}</p>
                    {car.plateNumber && (
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-white/40">رقم اللوحة: {car.plateNumber}</span>
                      </div>
                    )}
                    {car.mileage > 0 && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-[#d4a017]">{Number(car.mileage).toLocaleString()} كم</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteCar(car.id)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors"
                    aria-label="حذف السيارة"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Notifications Section
  if (activeSection === 'notifications') {
    return (
      <div className="pb-24 animate-fade-in">
        <div className="px-4 pt-4 pb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveSection('main')} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} className="text-white/70" />
            </button>
            <h2 className="text-xl font-bold text-white">الإشعارات</h2>
          </div>
        </div>

        <div className="px-4 space-y-4">
          <div className="feature-card p-4">
            <h4 className="text-white font-medium mb-4">إشعارات التطبيق</h4>
            
            {[
              { key: 'maintenance', label: 'تذكيرات الصيانة', desc: 'إشعارات مواعيد الصيانة' },
              { key: 'diagnosis', label: 'نتائج التشخيص', desc: 'إشعارات نتائج الفحص' },
              { key: 'offers', label: 'العروض والخصومات', desc: 'عروض مراكز الخدمة' },
              { key: 'updates', label: 'تحديثات التطبيق', desc: 'ميزات جديدة وتحسينات' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-white text-sm">{item.label}</p>
                  <p className="text-white/50 text-xs">{item.desc}</p>
                </div>
                <button 
                  onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    notifications[item.key as keyof typeof notifications] ? 'bg-[#d4a017]' : 'bg-white/20'
                  )}
                >
                  <div className={cn(
                    'w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all',
                    notifications[item.key as keyof typeof notifications] ? 'right-0.5' : 'left-0.5'
                  )} />
                </button>
              </div>
            ))}
          </div>

          <div className="feature-card p-4">
            <h4 className="text-white font-medium mb-4">قنوات الإشعارات</h4>
            
            {[
              { key: 'email', label: 'البريد الإلكتروني', desc: 'استلام إشعارات على الإيميل' },
              { key: 'sms', label: 'الرسائل النصية', desc: 'استلام إشعارات SMS' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-white text-sm">{item.label}</p>
                  <p className="text-white/50 text-xs">{item.desc}</p>
                </div>
                <button 
                  onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    notifications[item.key as keyof typeof notifications] ? 'bg-[#d4a017]' : 'bg-white/20'
                  )}
                >
                  <div className={cn(
                    'w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all',
                    notifications[item.key as keyof typeof notifications] ? 'right-0.5' : 'left-0.5'
                  )} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // About Section
  if (activeSection === 'about') {
    return (
      <div className="pb-24 animate-fade-in">
        <div className="px-4 pt-4 pb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveSection('main')} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} className="text-white/70" />
            </button>
            <h2 className="text-xl font-bold text-white">عن التطبيق</h2>
          </div>
        </div>

        <div className="px-4 text-center py-8">
          <div className="w-24 h-24 rounded-2xl gold-gradient flex items-center justify-center mx-auto mb-4">
            <span className="text-[#1a2744] font-bold text-4xl">S</span>
          </div>
          <h3 className="text-white font-bold text-xl mb-1">Super Hero In Your Car</h3>
          <p className="text-white/50 text-sm mb-2">البطل الخارق في سيارتك</p>
          <p className="text-[#d4a017] text-sm">الإصدار 1.0.0</p>
        </div>

        <div className="px-4 space-y-2">
          <div className="feature-card p-4">
            <h4 className="text-white font-medium mb-2">من نحن</h4>
            <p className="text-white/60 text-sm leading-relaxed">
              تطبيق Super Hero In Your Car هو حلك الذكي لمشاكل السيارات. نستخدم الذكاء الاصطناعي 
              لتشخيص الأعطال ومساعدتك في صيانة سيارتك بشكل احترافي.
            </p>
          </div>

          <div className="feature-card p-4">
            <h4 className="text-white font-medium mb-2">تواصل معنا</h4>
            <div className="space-y-2 text-sm">
              <p className="text-white/60">البريد: support@superherocar.com</p>
              <p className="text-white/60">الهاتف: +20 123 456 7890</p>
              <p className="text-white/60">الموقع: القاهرة، مصر</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button className="flex-1 feature-card p-3 text-center">
              <p className="text-white/50 text-xs">سياسة الخصوصية</p>
            </button>
            <button className="flex-1 feature-card p-3 text-center">
              <p className="text-white/50 text-xs">شروط الاستخدام</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Data Safety Section
  if (activeSection === 'data-safety') {
    return (
      <div className="pb-24 animate-fade-in">
        <div className="px-4 pt-4 pb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveSection('main')} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} className="text-white/70" />
            </button>
            <h2 className="text-xl font-bold text-white">أمان البيانات</h2>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* البيانات التي نجمعها */}
          <div className="feature-card p-4">
            <h4 className="text-white font-bold mb-3 flex items-center gap-2">
              <span>📋</span> البيانات التي يجمعها التطبيق
            </h4>
            <div className="space-y-3">
              {[
                { icon: '📧', label: 'بيانات الحساب', desc: 'البريد الإلكتروني والاسم ورقم الهاتف (عند التسجيل)' },
                { icon: '📸', label: 'صور السيارة', desc: 'صور تُرسَل للتشخيص بالذكاء الاصطناعي ثم تُحذَف' },
                { icon: '📍', label: 'الموقع الجغرافي', desc: 'للبحث عن مراكز الخدمة القريبة — بإذنك فقط' },
                { icon: '🚗', label: 'بيانات السيارة', desc: 'الماركة والموديل والصيانات التي تُضيفها' },
                { icon: '🔍', label: 'سجل التشخيصات', desc: 'نتائج التشخيص المحفوظة في حسابك' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className="text-xl flex-shrink-0 mt-0.5">{item.icon}</span>
                  <div>
                    <p className="text-white text-sm font-medium">{item.label}</p>
                    <p className="text-white/50 text-xs mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* حقوقك */}
          <div className="feature-card p-4">
            <h4 className="text-white font-bold mb-3 flex items-center gap-2">
              <span>🛡️</span> حقوقك وحماية بياناتك
            </h4>
            <div className="space-y-2 text-sm text-white/70">
              <p>✅ لا نبيع بياناتك لأي طرف ثالث</p>
              <p>✅ بياناتك مشفرة ومحمية بـ Firebase Security</p>
              <p>✅ يمكنك حذف حسابك وبياناتك في أي وقت</p>
              <p>✅ الصور المرسَلة للتشخيص لا تُخزَّن على السيرفر</p>
              <p>✅ الموقع الجغرافي يُستخدم فقط عند طلب المراكز القريبة</p>
            </div>
          </div>

          {/* حذف الحساب والبيانات من داخل التطبيق */}
          <div className="feature-card p-4 border border-red-500/20">
            <h4 className="text-white font-bold mb-2 flex items-center gap-2">
              <span>🗑️</span> حذف الحساب والبيانات
            </h4>
            <p className="text-white/60 text-xs mb-4 leading-relaxed">
              سيؤدي هذا الإجراء إلى حذف حسابك نهائياً مع جميع بيانات سياراتك وسجلات الصيانة والتشخيصات. لا يمكن التراجع عن هذا الإجراء.
            </p>
            {deleteError && (
              <div className="mb-3 bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-center">
                <p className="text-red-400 text-xs">{deleteError}</p>
              </div>
            )}
            {showDeleteConfirm ? (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 space-y-3">
                <p className="text-red-300 text-xs font-medium text-center leading-relaxed">
                  هل أنت متأكد من حذف حسابك وجميع بياناتك نهائياً؟
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteError(null);
                    }}
                    disabled={isDeleting}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/80 text-xs font-medium hover:bg-white/20 transition-colors disabled:opacity-50"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleConfirmDeleteAccount}
                    disabled={isDeleting}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    {isDeleting ? 'جاري الحذف...' : 'تأكيد الحذف النهائي'}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  setDeleteError(null);
                  setShowDeleteConfirm(true);
                }}
                className="w-full py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/30 transition-colors"
              >
                🗑️ حذف حسابي وجميع بياناتي نهائياً
              </button>
            )}
          </div>

          {/* تواصل للخصوصية */}
          <div className="feature-card p-4 text-center">
            <p className="text-white/50 text-xs">
              للاستفسارات عن الخصوصية: <span className="text-[#d4a017]">privacy@superherocar.com</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default SettingsPage;
