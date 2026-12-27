import { useState } from 'react';
import { 
  MapPin, 
  Search, 
  Phone, 
  Star, 
  Clock, 
  Navigation,
  List,
  Map as MapIcon,
  ChevronLeft,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ServiceCenter } from '@/types';

interface ServiceCentersPageProps {
  t: (key: string) => string;
}

// مراكز خدمة في السوق المصري (القاهرة الكبرى)
const egyptServiceCenters: ServiceCenter[] = [
  {
    id: '1',
    name: 'مركز صيانة الشروق المتكامل',
    address: 'مدينة الشروق، طريق السويس، القاهرة',
    phone: '0100-000-1122',
    rating: 4.7,
    reviewCount: 184,
    location: { lat: 30.1219, lng: 31.6062 },
    services: ['صيانة دورية', 'كشف أعطال بالكمبيوتر', 'عفشة وفرامل'],
    isOpen: true,
    distance: 'القاهرة - الشروق'
  },
  {
    id: '2',
    name: 'أوتو سيرفيس التجمع الخامس',
    address: 'شارع التسعين الجنوبي، القاهرة الجديدة',
    phone: '0100-000-3344',
    rating: 4.8,
    reviewCount: 265,
    location: { lat: 30.0131, lng: 31.4346 },
    services: ['تغيير زيت', 'تكييف سيارات', 'كهرباء وبطاريات'],
    isOpen: true,
    distance: 'القاهرة الجديدة'
  },
  {
    id: '3',
    name: 'مركز خدمة مدينة نصر السريع',
    address: 'شارع مصطفى النحاس، مدينة نصر، القاهرة',
    phone: '0111-000-5566',
    rating: 4.5,
    reviewCount: 142,
    location: { lat: 30.0561, lng: 31.3489 },
    services: ['صيانة عامة', 'إطارات وترصيص', 'فرامل'],
    isOpen: true,
    distance: 'مدينة نصر'
  },
  {
    id: '4',
    name: 'المعادي موتورز للصيانة المعتمدة',
    address: 'طريق الأوتوستراد، المعادي، القاهرة',
    phone: '0122-000-7788',
    rating: 4.6,
    reviewCount: 210,
    location: { lat: 29.9602, lng: 31.2785 },
    services: ['صيانة دورية', 'فحص شامل قبل الشراء', 'قطع غيار'],
    isOpen: true,
    distance: 'المعادي'
  },
];

export function ServiceCentersPage({ t }: ServiceCentersPageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCenter, setSelectedCenter] = useState<ServiceCenter | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const filteredCenters = egyptServiceCenters.filter(center =>
    center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    center.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openDirections = (center: ServiceCenter) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${center.location.lat},${center.location.lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        <Star size={14} className="text-yellow-400 fill-yellow-400" />
        <span className="text-white text-sm font-medium">{rating}</span>
        <span className="text-white/40 text-xs">({rating})</span>
      </div>
    );
  };

  if (selectedCenter) {
    return (
      <div className="pb-24 animate-fade-in">
        {/* Back Button */}
        <div className="px-4 pt-4">
          <button
            onClick={() => setSelectedCenter(null)}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
            <span>رجوع</span>
          </button>
        </div>

        {/* Center Header */}
        <div className="px-4 py-6">
          <div className="w-20 h-20 rounded-2xl bg-white/5 mx-auto mb-4 flex items-center justify-center">
            <MapPin size={40} className="text-[#d4a017]" />
          </div>
          <h2 className="text-xl font-bold text-white text-center">{selectedCenter.name}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            {renderStars(selectedCenter.rating)}
          </div>
        </div>

        {/* Info Cards */}
        <div className="px-4 space-y-3">
          <div className="feature-card p-4">
            <div className="flex items-center gap-3">
              <MapPin size={20} className="text-[#d4a017]" />
              <div>
                <p className="text-white/50 text-xs">العنوان</p>
                <p className="text-white text-sm">{selectedCenter.address}</p>
              </div>
            </div>
          </div>

          <div className="feature-card p-4">
            <div className="flex items-center gap-3">
              <Phone size={20} className="text-[#d4a017]" />
              <div>
                <p className="text-white/50 text-xs">الهاتف</p>
                <p className="text-white text-sm" dir="ltr">{selectedCenter.phone}</p>
              </div>
            </div>
          </div>

          <div className="feature-card p-4">
            <div className="flex items-center gap-3">
              <Clock size={20} className="text-[#d4a017]" />
              <div>
                <p className="text-white/50 text-xs">الحالة</p>
                <p className={cn(
                  'text-sm font-medium',
                  selectedCenter.isOpen ? 'text-emerald-400' : 'text-red-400'
                )}>
                  {selectedCenter.isOpen ? 'مفتوح الآن' : 'مغلق'}
                </p>
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="feature-card p-4">
            <p className="text-white/50 text-xs mb-3">الخدمات</p>
            <div className="flex flex-wrap gap-2">
              {selectedCenter.services.map((service, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-white/70 text-xs"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-4 mt-6 flex gap-3">
          <a
            href={`tel:${selectedCenter.phone}`}
            className="flex-1 btn-secondary flex items-center justify-center gap-2"
          >
            <Phone size={18} />
            اتصال
          </a>
          <button
            onClick={() => openDirections(selectedCenter)}
            className="flex-1 btn-primary flex items-center justify-center gap-2"
          >
            <Navigation size={18} />
            الاتجاهات
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-6">
        <h2 className="text-2xl font-bold text-white">{t('findServiceCenters')}</h2>
        <p className="text-white/60 text-sm mt-1">اكتشف أفضل مراكز الخدمة القريبة</p>
      </div>

      {/* Search and Filter */}
      <div className="px-4 mb-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مركز خدمة..."
              className="input-field pr-11 text-sm"
              dir="rtl"
            />
          </div>
          <button 
            onClick={() => setFilterOpen(!filterOpen)}
            className={cn(
              'p-3 rounded-xl transition-colors',
              filterOpen ? 'bg-[#d4a017] text-[#1a2744]' : 'bg-white/5 text-white/60 hover:bg-white/10'
            )}
          >
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* View Toggle */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl w-fit">
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              viewMode === 'list'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            <List size={16} />
            {t('list')}
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              viewMode === 'map'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            <MapIcon size={16} />
            {t('map')}
          </button>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="px-4">
          <div className="space-y-3">
            {filteredCenters.map((center, index) => (
              <button
                key={center.id}
                onClick={() => setSelectedCenter(center)}
                className="w-full feature-card p-4 text-right touch-feedback animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                    <MapPin size={24} className="text-[#d4a017]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="text-white font-bold text-sm truncate">{center.name}</h3>
                      <span className="text-[#d4a017] text-xs font-medium whitespace-nowrap mr-2">
                        {center.distance}
                      </span>
                    </div>
                    <p className="text-white/50 text-xs mb-2 truncate">{center.address}</p>
                    <div className="flex items-center justify-between">
                      {renderStars(center.rating)}
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        center.isOpen 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : 'bg-red-500/20 text-red-400'
                      )}>
                        {center.isOpen ? 'مفتوح' : 'مغلق'}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Map View (Placeholder) */}
      {viewMode === 'map' && (
        <div className="px-4 animate-fade-in">
          <div className="feature-card p-8 text-center min-h-[400px] flex flex-col items-center justify-center">
            <MapIcon size={64} className="text-white/20 mb-4" />
            <h3 className="text-white font-bold mb-2">الخريطة</h3>
            <p className="text-white/50 text-sm">سيتم دمج خرائط Google قريباً</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ServiceCentersPage;
