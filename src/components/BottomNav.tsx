import { 
  Home, 
  ScanLine, 
  Database, 
  Wrench, 
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AppPage } from '@/types';

interface BottomNavProps {
  currentPage: AppPage;
  onPageChange: (page: AppPage) => void;
  t: (key: string) => string;
}

export function BottomNav({ currentPage, onPageChange, t }: BottomNavProps) {
  const navItems: { id: AppPage; icon: typeof Home; label: string }[] = [
    { id: 'home', icon: Home, label: t('home') },
    { id: 'diagnosis', icon: ScanLine, label: t('diagnosis') },
    { id: 'car-database', icon: Database, label: t('carDatabase') },
    { id: 'maintenance', icon: Wrench, label: t('maintenance') },
    { id: 'service-centers', icon: MapPin, label: t('serviceCenters') },
  ];

  return (
    <nav className="bottom-nav safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                'flex flex-col items-center justify-center min-w-[60px] py-2 px-3 rounded-xl transition-all duration-300 touch-feedback',
                isActive 
                  ? 'text-[#d4a017]' 
                  : 'text-white/50 hover:text-white/70'
              )}
            >
              <div className={cn(
                'relative p-2 rounded-xl transition-all duration-300',
                isActive && 'bg-[#d4a017]/20'
              )}>
                <Icon 
                  size={22} 
                  strokeWidth={isActive ? 2.5 : 2}
                  className={cn(
                    'transition-transform duration-300',
                    isActive && 'scale-110'
                  )}
                />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#d4a017]" />
                )}
              </div>
              <span className={cn(
                'text-[10px] mt-1 font-medium transition-all duration-300',
                isActive ? 'opacity-100' : 'opacity-70'
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
