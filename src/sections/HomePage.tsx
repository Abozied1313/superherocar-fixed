import { useEffect, useState } from 'react';
import { 
  ScanLine, 
  Database, 
  Wrench, 
  MapPin, 
  GraduationCap,
  ChevronLeft,
  Car,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { carService, maintenanceService, diagnosisService } from '@/config/firebase';
import type { AppPage } from '@/types';

interface HomePageProps {
  onPageChange: (page: AppPage) => void;
  t: (key: string) => string;
}

interface QuickAction {
  id: string;
  icon: typeof ScanLine;
  title: string;
  description: string;
  color: string;
  page: AppPage;
}

interface ActivityItem {
  id: string;
  type: 'diagnosis' | 'maintenance';
  title: string;
  date: string;
}

export function HomePage({ onPageChange, t }: HomePageProps) {
  const { user } = useAuth();
  const [primaryCar, setPrimaryCar] = useState<any | null>(null);
  const [maintenanceCount, setMaintenanceCount] = useState(0);
  const [diagnosisCount, setDiagnosisCount] = useState(0);
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    let active = true;
    const loadUserData = async () => {
      if (!user?.uid) return;
      const [carsRes, maintRes, diagRes] = await Promise.all([
        carService.getCars(user.uid),
        maintenanceService.getRecords(user.uid),
        diagnosisService.getHistory(user.uid),
      ]);
      if (!active) return;

      const cars = carsRes.success ? (carsRes.cars || []) : [];
      const records = maintRes.success ? (maintRes.records || []) : [];
      const diagnoses = diagRes.success ? (diagRes.diagnoses || []) : [];

      setPrimaryCar(cars[0] || null);
      setMaintenanceCount(records.length);
      setDiagnosisCount(diagnoses.length);

      const activities: ActivityItem[] = [
        ...diagnoses.slice(0, 3).map((d: any) => ({
          id: `diag-${d.id}`,
          type: 'diagnosis' as const,
          title: `تشخيص: ${d.issue || 'فحص بالذكاء الاصطناعي'}`,
          date: d.severity ? `الخطورة: ${d.severity}` : 'تشخيص ذكي',
        })),
        ...records.slice(0, 3).map((r: any) => ({
          id: `maint-${r.id}`,
          type: 'maintenance' as const,
          title: `${r.type || 'صيانة'}${r.cost ? ` (${r.cost} جنيه)` : ''}`,
          date: r.date || 'سجل صيانة',
        })),
      ].slice(0, 4);

      setRecentActivities(activities);
    };
    loadUserData();
    return () => { active = false; };
  }, [user?.uid]);

  const displayName = user?.displayName || 'مستخدم سوبر هيرو';
  const avatarInitial = displayName.trim().charAt(0) || 'س';

  const quickActions: QuickAction[] = [
    {
      id: 'diagnosis',
      icon: ScanLine,
      title: t('smartDiagnosis'),
      description: t('smartDiagnosisDesc'),
      color: 'from-emerald-500 to-teal-600',
      page: 'diagnosis'
    },
    {
      id: 'car-database',
      icon: Database,
      title: t('carInfo'),
      description: t('carInfoDesc'),
      color: 'from-blue-500 to-indigo-600',
      page: 'car-database'
    },
    {
      id: 'maintenance',
      icon: Wrench,
      title: t('maintenanceTracking'),
      description: t('maintenanceTrackingDesc'),
      color: 'from-orange-500 to-red-600',
      page: 'maintenance'
    },
    {
      id: 'service-centers',
      icon: MapPin,
      title: t('findServiceCenters'),
      description: t('findServiceCentersDesc'),
      color: 'from-purple-500 to-pink-600',
      page: 'service-centers'
    },
    {
      id: 'education',
      icon: GraduationCap,
      title: t('learnAndDrive'),
      description: t('learnAndDriveDesc'),
      color: 'from-cyan-500 to-blue-600',
      page: 'education'
    },
  ];

  return (
    <div className="pb-24 animate-fade-in">
      {/* Welcome Section */}
      <div className="px-4 pt-4 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/60 text-sm">{t('welcome')}</p>
            <h2 className="text-2xl font-bold text-white mt-1">{displayName}</h2>
          </div>
          <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center">
            <span className="text-[#1a2744] font-bold text-xl">{avatarInitial}</span>
          </div>
        </div>
      </div>

      {/* Selected Car Card */}
      <div className="px-4 mb-6">
        <div className="feature-card p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center">
              <Car size={32} className="text-[#d4a017]" />
            </div>
            <div className="flex-1">
              <p className="text-white/60 text-xs">السيارة الحالية</p>
              {primaryCar ? (
                <>
                  <h3 className="text-white font-bold text-lg">
                    {primaryCar.brand} {primaryCar.model} {primaryCar.year}
                  </h3>
                  <p className="text-white/50 text-sm">
                    {primaryCar.mileage ? `${Number(primaryCar.mileage).toLocaleString()} كم` : 'أضف قراءة العداد من الإعدادات'}
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-white font-bold text-base">لم تتم إضافة سيارة بعد</h3>
                  <p className="text-white/50 text-xs">أضف سيارتك من الإعدادات ← سياراتي</p>
                </>
              )}
            </div>
            <button
              onClick={() => onPageChange('maintenance')}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              aria-label="الصيانة"
            >
              <ChevronLeft size={20} className="text-white/60" />
            </button>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/10">
            <div className="text-center">
              <p className="text-[#d4a017] font-bold text-lg">{maintenanceCount}</p>
              <p className="text-white/50 text-xs">صيانة</p>
            </div>
            <div className="text-center border-x border-white/10">
              <p className="text-emerald-400 font-bold text-lg">{primaryCar ? 'نشط' : '—'}</p>
              <p className="text-white/50 text-xs">الحالة</p>
            </div>
            <div className="text-center">
              <p className="text-orange-400 font-bold text-lg">{diagnosisCount}</p>
              <p className="text-white/50 text-xs">تشخيصات</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="px-4 mb-6">
        <h3 className="text-white font-bold mb-4">الخدمات السريعة</h3>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onPageChange(action.page)}
                className={cn(
                  'feature-card p-4 text-right touch-feedback animate-slide-up',
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={cn(
                  'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-3',
                  action.color
                )}>
                  <Icon size={24} className="text-white" />
                </div>
                <h4 className="text-white font-bold text-sm mb-1">{action.title}</h4>
                <p className="text-white/50 text-xs leading-relaxed">{action.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold">النشاط الأخير</h3>
          <button onClick={() => onPageChange('maintenance')} className="text-[#d4a017] text-sm">عرض الكل</button>
        </div>
        
        {recentActivities.length === 0 ? (
          <div className="feature-card p-4 text-center">
            <p className="text-white/50 text-sm">لا يوجد نشاط مسجل بعد — ابدأ أول تشخيص أو أضف سجل صيانة.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivities.map((activity, index) => {
              const Icon = activity.type === 'diagnosis' ? AlertCircle : Calendar;
              return (
                <div
                  key={activity.id}
                  className="feature-card p-3 flex items-center gap-3 animate-slide-up"
                  style={{ animationDelay: `${(index + 5) * 0.1}s` }}
                >
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-[#d4a017]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{activity.title}</p>
                    <p className="text-white/50 text-xs">{activity.date}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Assistant Banner */}
      <div className="px-4 mt-6">
        <button 
          onClick={() => onPageChange('diagnosis')}
          className="w-full feature-card p-4 flex items-center gap-4 touch-feedback"
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#d4a017] to-[#f4d03f] flex items-center justify-center animate-pulse-glow">
            <span className="text-2xl">🤖</span>
          </div>
          <div className="flex-1 text-right">
            <h4 className="text-white font-bold">التشخيص بالذكاء الاصطناعي</h4>
            <p className="text-white/60 text-sm">صوّر أو سجّل الصوت أو اوصف المشكلة</p>
          </div>
          <ChevronLeft size={20} className="text-white/40" />
        </button>
      </div>
    </div>
  );
}

export default HomePage;
