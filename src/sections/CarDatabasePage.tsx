import { useState } from 'react';
import { 
  Search, 
  ChevronLeft, 
  CarIcon, 
  Settings,
  Fuel,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Car as CarType } from '@/types';

interface CarDatabasePageProps {
  t: (key: string) => string;
}

// Mock car data
const carBrands = [
  { id: 'toyota', name: 'تويوتا', logo: '🚗' },
  { id: 'honda', name: 'هوندا', logo: '🚗' },
  { id: 'nissan', name: 'نيسان', logo: '🚗' },
  { id: 'hyundai', name: 'هيونداي', logo: '🚗' },
  { id: 'kia', name: 'كيا', logo: '🚗' },
  { id: 'mercedes', name: 'مرسيدس', logo: '🚗' },
  { id: 'bmw', name: 'بي إم دبليو', logo: '🚗' },
  { id: 'audi', name: 'أودي', logo: '🚗' },
];

const mockCars: CarType[] = [
  {
    id: '1',
    brand: 'تويوتا',
    model: 'كامري',
    year: 2023,
    specs: {
      engine: '2.5L 4-cylinder',
      horsepower: '203 HP',
      torque: '184 lb-ft',
      fuelType: 'بنزين',
      transmission: 'أوتوماتيك 8 سرعات',
      fuelConsumption: '7.5 لتر/100كم'
    },
    commonIssues: [
      { id: '1', title: 'صوت في الفرامل', description: 'صوت صرصرة عند الضغط على الفرامل', severity: 'medium', estimatedCost: '300-500 جنيه' },
      { id: '2', title: 'اهتزاز في المقود', description: 'اهتزاز المقود على سرعات عالية', severity: 'low', estimatedCost: '100-200 جنيه' },
    ]
  },
  {
    id: '2',
    brand: 'تويوتا',
    model: 'كورولا',
    year: 2023,
    specs: {
      engine: '1.8L 4-cylinder',
      horsepower: '139 HP',
      torque: '126 lb-ft',
      fuelType: 'بنزين',
      transmission: 'CVT',
      fuelConsumption: '6.2 لتر/100كم'
    },
    commonIssues: [
      { id: '3', title: 'بطء في الاستجابة', description: 'تأخر في استجابة دواسة البنزين', severity: 'low', estimatedCost: 'مجاني - 50 جنيه' },
    ]
  },
  {
    id: '3',
    brand: 'هوندا',
    model: 'أكورد',
    year: 2023,
    specs: {
      engine: '1.5L Turbo',
      horsepower: '192 HP',
      torque: '192 lb-ft',
      fuelType: 'بنزين',
      transmission: 'CVT',
      fuelConsumption: '7.8 لتر/100كم'
    },
    commonIssues: [
      { id: '4', title: 'تسرب زيت', description: 'تسرب زيت من الحشية', severity: 'medium', estimatedCost: '400-600 جنيه' },
    ]
  },
];

export function CarDatabasePage({ t }: CarDatabasePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);

  const filteredCars = mockCars.filter(car => {
    const matchesSearch = car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         car.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBrand = selectedBrand ? car.brand === carBrands.find(b => b.id === selectedBrand)?.name : true;
    return matchesSearch && matchesBrand;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-400 bg-red-400/10';
      case 'medium':
        return 'text-orange-400 bg-orange-400/10';
      case 'low':
        return 'text-emerald-400 bg-emerald-400/10';
      default:
        return 'text-emerald-400 bg-emerald-400/10';
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'عالي';
      case 'medium':
        return 'متوسط';
      case 'low':
        return 'منخفض';
      default:
        return 'منخفض';
    }
  };

  if (selectedCar) {
    return (
      <div className="pb-24 animate-fade-in">
        {/* Back Button */}
        <div className="px-4 pt-4">
          <button
            onClick={() => setSelectedCar(null)}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
            <span>رجوع</span>
          </button>
        </div>

        {/* Car Header */}
        <div className="px-4 py-6 text-center">
          <div className="w-24 h-24 rounded-2xl bg-white/5 mx-auto mb-4 flex items-center justify-center">
            <CarIcon size={48} className="text-[#d4a017]" />
          </div>
          <h2 className="text-2xl font-bold text-white">{selectedCar.brand} {selectedCar.model}</h2>
          <p className="text-white/60">{selectedCar.year}</p>
        </div>

        {/* Specifications */}
        <div className="px-4 mb-6">
          <h3 className="text-white font-bold mb-3">المواصفات</h3>
          <div className="grid grid-cols-2 gap-3">
            {selectedCar.specs && (
              <>
                <div className="feature-card p-3">
                  <Settings size={20} className="text-[#d4a017] mb-2" />
                  <p className="text-white/50 text-xs">المحرك</p>
                  <p className="text-white text-sm font-medium">{selectedCar.specs.engine}</p>
                </div>
                <div className="feature-card p-3">
                  <Settings size={20} className="text-[#d4a017] mb-2" />
                  <p className="text-white/50 text-xs">القوة</p>
                  <p className="text-white text-sm font-medium">{selectedCar.specs.horsepower}</p>
                </div>
                <div className="feature-card p-3">
                  <Fuel size={20} className="text-[#d4a017] mb-2" />
                  <p className="text-white/50 text-xs">نوع الوقود</p>
                  <p className="text-white text-sm font-medium">{selectedCar.specs.fuelType}</p>
                </div>
                <div className="feature-card p-3">
                  <CarIcon size={20} className="text-[#d4a017] mb-2" />
                  <p className="text-white/50 text-xs">ناقل الحركة</p>
                  <p className="text-white text-sm font-medium">{selectedCar.specs.transmission}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Common Issues */}
        <div className="px-4">
          <h3 className="text-white font-bold mb-3">المشاكل الشائعة</h3>
          <div className="space-y-3">
            {selectedCar.commonIssues?.map((issue) => (
              <div
                key={issue.id}
                className="feature-card p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle size={20} className="text-orange-400 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium">{issue.title}</h4>
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        getSeverityColor(issue.severity)
                      )}>
                        {getSeverityLabel(issue.severity)}
                      </span>
                    </div>
                    <p className="text-white/60 text-sm mb-2">{issue.description}</p>
                    <p className="text-[#d4a017] text-sm">التكلفة: {issue.estimatedCost}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-6">
        <h2 className="text-2xl font-bold text-white">{t('carInfo')}</h2>
        <p className="text-white/60 text-sm mt-1">اكتشف مواصفات ومشاكل السيارات</p>
      </div>

      {/* Search */}
      <div className="px-4 mb-4">
        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchCars')}
            className="input-field pr-12"
            dir="rtl"
          />
        </div>
      </div>

      {/* Brands Filter */}
      <div className="px-4 mb-6">
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          <button
            onClick={() => setSelectedBrand(null)}
            className={cn(
              'flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all',
              selectedBrand === null
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            )}
          >
            الكل
          </button>
          {carBrands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => setSelectedBrand(brand.id)}
              className={cn(
                'flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                selectedBrand === brand.id
                  ? 'bg-[#d4a017] text-[#1a2744]'
                  : 'bg-white/5 text-white/70 hover:bg-white/10'
              )}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      {/* Cars List */}
      <div className="px-4">
        <div className="space-y-3">
          {filteredCars.map((car, index) => (
            <button
              key={car.id}
              onClick={() => setSelectedCar(car)}
              className="w-full feature-card p-4 text-right touch-feedback animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                  <CarIcon size={32} className="text-[#d4a017]" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-bold">{car.brand} {car.model}</h3>
                  <p className="text-white/50 text-sm">{car.year}</p>
                  {car.specs && (
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-white/40">{car.specs.engine}</span>
                      <span className="text-xs text-white/40">•</span>
                      <span className="text-xs text-white/40">{car.specs.fuelType}</span>
                    </div>
                  )}
                </div>
                <ChevronLeft size={20} className="text-white/40" />
              </div>
            </button>
          ))}
        </div>

        {filteredCars.length === 0 && (
          <div className="text-center py-12">
            <CarIcon size={48} className="text-white/20 mx-auto mb-4" />
            <p className="text-white/50">لا توجد نتائج</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CarDatabasePage;
