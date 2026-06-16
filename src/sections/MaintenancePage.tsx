import { useState } from 'react';
import { 
  Plus, 
  Calendar, 
  Bell, 
  CheckCircle2, 
  Clock,
  Wrench,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MaintenanceRecord, MaintenanceReminder } from '@/types';

interface MaintenancePageProps {
  t: (key: string) => string;
}

// Mock data
const mockRecords: MaintenanceRecord[] = [
  {
    id: '1',
    date: '2026-03-15',
    type: 'تغيير زيت',
    description: 'تغيير زيت المحرك والفلتر',
    cost: 250,
    mileage: 45000,
    serviceCenter: 'تويوتا الرسمي'
  },
  {
    id: '2',
    date: '2026-01-20',
    type: 'صيانة دورية',
    description: 'صيانة 40,000 كم',
    cost: 800,
    mileage: 40000,
    serviceCenter: 'مركز الصيانة السريع'
  },
  {
    id: '3',
    date: '2025-11-10',
    type: 'تغيير إطارات',
    description: 'تغيير الإطارات الأمامية',
    cost: 1200,
    mileage: 35000,
    serviceCenter: 'إطارات المستقبل'
  },
];

const mockReminders: MaintenanceReminder[] = [
  {
    id: '1',
    title: 'تغيير زيت المحرك',
    description: 'موعد تغيير الزيت القادم',
    dueDate: '2026-06-15',
    dueMileage: 50000,
    isOverdue: false
  },
  {
    id: '2',
    title: 'فحص الفرامل',
    description: 'فحص وتغيير تيل الفرامل إذا لزم الأمر',
    dueDate: '2026-05-01',
    dueMileage: 48000,
    isOverdue: false
  },
  {
    id: '3',
    title: 'تدوير الإطارات',
    description: 'تبديل مواقع الإطارات',
    dueDate: '2026-04-01',
    dueMileage: 47000,
    isOverdue: true
  },
];

export function MaintenancePage({ t }: MaintenancePageProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'reminders'>('history');
  const [showAddModal, setShowAddModal] = useState(false);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getDaysUntil = (dateStr: string) => {
    const due = new Date(dateStr);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">{t('maintenanceTracking')}</h2>
            <p className="text-white/60 text-sm mt-1">تتبع صياناتك واحصل على تذكيرات</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center touch-feedback"
          >
            <Plus size={24} className="text-[#1a2744]" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 mb-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="feature-card p-4 text-center">
            <Wrench size={24} className="text-[#d4a017] mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{mockRecords.length}</p>
            <p className="text-white/50 text-xs">صيانات</p>
          </div>
          <div className="feature-card p-4 text-center">
            <DollarSign size={24} className="text-emerald-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">
              {mockRecords.reduce((sum, r) => sum + r.cost, 0)}
            </p>
            <p className="text-white/50 text-xs">إجمالي التكلفة</p>
          </div>
          <div className="feature-card p-4 text-center">
            <Bell size={24} className="text-orange-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">
              {mockReminders.filter(r => r.isOverdue).length}
            </p>
            <p className="text-white/50 text-xs">متأخرة</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === 'history'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            {t('history')}
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={cn(
              'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === 'reminders'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            {t('reminders')}
          </button>
        </div>
      </div>

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="px-4 animate-slide-up">
          <div className="space-y-3">
            {mockRecords.map((record, index) => (
              <div
                key={record.id}
                className="feature-card p-4 animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#d4a017]/20 flex items-center justify-center flex-shrink-0">
                    <Wrench size={18} className="text-[#d4a017]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-white font-medium">{record.type}</h4>
                      <span className="text-emerald-400 font-bold">{record.cost} جنيه</span>
                    </div>
                    <p className="text-white/60 text-sm mb-2">{record.description}</p>
                    <div className="flex items-center gap-4 text-xs text-white/40">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(record.date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        {record.mileage.toLocaleString()} كم
                      </span>
                    </div>
                    {record.serviceCenter && (
                      <p className="text-white/40 text-xs mt-2">{record.serviceCenter}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reminders Tab */}
      {activeTab === 'reminders' && (
        <div className="px-4 animate-slide-up">
          <div className="space-y-3">
            {mockReminders.map((reminder, index) => {
              const daysUntil = getDaysUntil(reminder.dueDate);
              
              return (
                <div
                  key={reminder.id}
                  className={cn(
                    'feature-card p-4 border animate-slide-up',
                    reminder.isOverdue 
                      ? 'border-red-500/30 bg-red-500/5' 
                      : daysUntil <= 7 
                        ? 'border-orange-500/30 bg-orange-500/5'
                        : 'border-white/10'
                  )}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                      reminder.isOverdue 
                        ? 'bg-red-500/20' 
                        : daysUntil <= 7 
                          ? 'bg-orange-500/20'
                          : 'bg-[#d4a017]/20'
                    )}>
                      <Bell size={18} className={cn(
                        reminder.isOverdue 
                          ? 'text-red-400' 
                          : daysUntil <= 7 
                            ? 'text-orange-400'
                            : 'text-[#d4a017]'
                      )} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-white font-medium">{reminder.title}</h4>
                        {reminder.isOverdue ? (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">
                            متأخر
                          </span>
                        ) : daysUntil <= 7 ? (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400">
                            قريب
                          </span>
                        ) : null}
                      </div>
                      <p className="text-white/60 text-sm mb-2">{reminder.description}</p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className={cn(
                          'flex items-center gap-1',
                          reminder.isOverdue ? 'text-red-400' : 'text-white/40'
                        )}>
                          <Clock size={12} />
                          {reminder.isOverdue 
                            ? `متأخر بـ ${Math.abs(daysUntil)} يوم`
                            : `بعد ${daysUntil} يوم`
                          }
                        </span>
                        {reminder.dueMileage && (
                          <span className="text-white/40 flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            عند {reminder.dueMileage.toLocaleString()} كم
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end"
          onClick={() => setShowAddModal(false)}
        >
          <div 
            className="w-full bg-[#1a2744] rounded-t-3xl p-6 animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
            <h3 className="text-white font-bold text-lg mb-4">إضافة سجل صيانة</h3>
            <p className="text-white/60 text-center py-8">قريباً - سيتم إضافة هذه الميزة</p>
            <button 
              onClick={() => setShowAddModal(false)}
              className="w-full btn-secondary"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenancePage;
