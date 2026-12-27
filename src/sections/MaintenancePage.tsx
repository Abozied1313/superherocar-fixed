import { useEffect, useState } from 'react';
import { 
  Plus, 
  Calendar, 
  Bell, 
  CheckCircle2, 
  Clock,
  Wrench,
  DollarSign,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { maintenanceService } from '@/config/firebase';
import type { MaintenanceRecord, MaintenanceReminder } from '@/types';

interface MaintenancePageProps {
  t: (key: string) => string;
}

const defaultReminders: MaintenanceReminder[] = [
  {
    id: '1',
    title: 'تغيير زيت المحرك والفلتر',
    description: 'كل 5,000 إلى 10,000 كم حسب نوع الزيت',
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    dueMileage: 10000,
    isOverdue: false
  },
  {
    id: '2',
    title: 'فحص تيل الفرامل',
    description: 'فحص سماكة التيل الأمامي والخلفي',
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    isOverdue: false
  },
];

export function MaintenancePage({ t }: MaintenancePageProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'history' | 'reminders'>('history');
  const [showAddModal, setShowAddModal] = useState(false);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Form fields
  const [type, setType] = useState('تغيير زيت المحرك');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [mileage, setMileage] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [serviceCenter, setServiceCenter] = useState('');

  const loadRecords = async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const res = await maintenanceService.getRecords(user.uid);
    if (res.success && Array.isArray(res.records)) {
      setRecords(res.records as MaintenanceRecord[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRecords();
  }, [user?.uid]);

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    setFormError('');

    const parsedCost = Number(cost);
    const parsedMileage = Number(mileage || 0);
    if (!type.trim() || Number.isNaN(parsedCost) || parsedCost < 0) {
      setFormError('يرجى إدخال نوع الصيانة وتكلفة صحيحة بالجنيه المصري.');
      return;
    }

    setSaving(true);
    const res = await maintenanceService.addRecord(user.uid, {
      type: type.trim(),
      description: description.trim() || type.trim(),
      cost: parsedCost,
      mileage: parsedMileage,
      date,
      serviceCenter: serviceCenter.trim(),
    });
    setSaving(false);

    if (res.success) {
      setDescription('');
      setCost('');
      setMileage('');
      setServiceCenter('');
      setShowAddModal(false);
      await loadRecords();
    } else {
      setFormError(('error' in res && res.error) ? String(res.error) : 'تعذر حفظ سجل الصيانة');
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!user?.uid) return;
    const res = await maintenanceService.deleteRecord(user.uid, recordId);
    if (res.success) {
      setRecords(prev => prev.filter(r => r.id !== recordId));
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('ar-EG', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getDaysUntil = (dateStr: string) => {
    const due = new Date(dateStr);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const totalCost = records.reduce((sum, r) => sum + (Number(r.cost) || 0), 0);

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
            aria-label="إضافة سجل صيانة"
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
            <p className="text-2xl font-bold text-white">{records.length}</p>
            <p className="text-white/50 text-xs">صيانات</p>
          </div>
          <div className="feature-card p-4 text-center">
            <DollarSign size={24} className="text-emerald-400 mx-auto mb-2" />
            <p className="text-xl font-bold text-white">{totalCost.toLocaleString()}</p>
            <p className="text-white/50 text-xs">إجمالي (جنيه)</p>
          </div>
          <div className="feature-card p-4 text-center">
            <Bell size={24} className="text-orange-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{defaultReminders.length}</p>
            <p className="text-white/50 text-xs">تذكيرات</p>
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
          {loading ? (
            <div className="feature-card p-6 text-center text-white/50 text-sm">جاري تحميل سجلات الصيانة...</div>
          ) : records.length === 0 ? (
            <div className="feature-card p-8 text-center">
              <Wrench size={36} className="text-white/20 mx-auto mb-3" />
              <p className="text-white/70 font-medium mb-1">لا توجد سجلات صيانة بعد</p>
              <p className="text-white/40 text-xs mb-4">اضغط على زر (+) لإضافة أول صيانة لسيارتك</p>
              <button onClick={() => setShowAddModal(true)} className="btn-primary text-sm">
                إضافة سجل صيانة
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((record, index) => (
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
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-400 font-bold">{Number(record.cost).toLocaleString()} جنيه</span>
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="p-1 rounded-lg hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
                            aria-label="حذف السجل"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="text-white/60 text-sm mb-2">{record.description}</p>
                      <div className="flex items-center gap-4 text-xs text-white/40">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {formatDate(record.date)}
                        </span>
                        {record.mileage > 0 && (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            {Number(record.mileage).toLocaleString()} كم
                          </span>
                        )}
                      </div>
                      {record.serviceCenter && (
                        <p className="text-white/40 text-xs mt-2">{record.serviceCenter}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reminders Tab */}
      {activeTab === 'reminders' && (
        <div className="px-4 animate-slide-up">
          <div className="space-y-3">
            {defaultReminders.map((reminder, index) => {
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
                    <div className="w-10 h-10 rounded-lg bg-[#d4a017]/20 flex items-center justify-center flex-shrink-0">
                      <Bell size={18} className="text-[#d4a017]" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-1">{reminder.title}</h4>
                      <p className="text-white/60 text-sm mb-2">{reminder.description}</p>
                      <div className="flex items-center gap-4 text-xs text-white/40">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          بعد {daysUntil} يوم
                        </span>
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
            className="w-full max-w-[430px] mx-auto bg-[#1a2744] rounded-t-3xl p-6 animate-slide-up max-h-[85vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-5" />
            <h3 className="text-white font-bold text-lg mb-4">إضافة سجل صيانة</h3>

            {formError && (
              <div className="mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddRecord} className="space-y-3">
              <div>
                <label className="text-white/60 text-xs mb-1 block">نوع الصيانة</label>
                <input
                  type="text"
                  value={type}
                  onChange={e => setType(e.target.value)}
                  placeholder="مثال: تغيير زيت المحرك والفلتر"
                  className="input-field text-sm"
                  dir="rtl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/60 text-xs mb-1 block">التكلفة (جنيه)</label>
                  <input
                    type="number"
                    min="0"
                    value={cost}
                    onChange={e => setCost(e.target.value)}
                    placeholder="850"
                    className="input-field text-sm"
                    dir="ltr"
                    required
                  />
                </div>
                <div>
                  <label className="text-white/60 text-xs mb-1 block">العداد (كم)</label>
                  <input
                    type="number"
                    min="0"
                    value={mileage}
                    onChange={e => setMileage(e.target.value)}
                    placeholder="195000"
                    className="input-field text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/60 text-xs mb-1 block">التاريخ</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="input-field text-sm"
                    dir="ltr"
                    required
                  />
                </div>
                <div>
                  <label className="text-white/60 text-xs mb-1 block">مركز الخدمة (اختياري)</label>
                  <input
                    type="text"
                    value={serviceCenter}
                    onChange={e => setServiceCenter(e.target.value)}
                    placeholder="اسم المركز"
                    className="input-field text-sm"
                    dir="rtl"
                  />
                </div>
              </div>

              <div>
                <label className="text-white/60 text-xs mb-1 block">ملاحظات (اختياري)</label>
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="تفاصيل إضافية عن الصيانة"
                  className="input-field text-sm"
                  dir="rtl"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 btn-secondary text-sm py-3"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 btn-primary text-sm py-3 disabled:opacity-50"
                >
                  {saving ? 'جاري الحفظ...' : 'حفظ السجل'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenancePage;
