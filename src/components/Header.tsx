import { Bell, MessageCircle, Globe, Settings } from 'lucide-react';
import type { Language } from '@/types';

interface HeaderProps {
  t: (key: string) => string;
  language: Language;
  onToggleLanguage: () => void;
  onOpenChat: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  notificationCount?: number;
}

export function Header({ 
  t, 
  onToggleLanguage, 
  onOpenChat, 
  onOpenNotifications,
  onOpenSettings,
  notificationCount = 0 
}: HeaderProps) {
  return (
    <header className="safe-area-top glass sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
            <span className="text-[#1a2744] font-bold text-lg">S</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold gold-text leading-tight">
              {t('appName')}
            </h1>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {/* Language Toggle */}
          <button
            onClick={onToggleLanguage}
            className="p-2.5 rounded-xl hover:bg-white/10 transition-colors touch-feedback"
            aria-label="Toggle Language"
          >
            <Globe size={20} className="text-white/70" />
          </button>

          {/* Notifications */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2.5 rounded-xl hover:bg-white/10 transition-colors touch-feedback"
            aria-label="Notifications"
          >
            <Bell size={20} className="text-white/70" />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </button>

          {/* Chat */}
          <button
            onClick={onOpenChat}
            className="p-2.5 rounded-xl hover:bg-white/10 transition-colors touch-feedback"
            aria-label="Chat"
          >
            <MessageCircle size={20} className="text-white/70" />
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="p-2.5 rounded-xl hover:bg-white/10 transition-colors touch-feedback"
            aria-label="Settings"
          >
            <Settings size={20} className="text-white/70" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
