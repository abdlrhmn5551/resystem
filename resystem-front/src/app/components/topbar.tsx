import { Search, Bell, Moon, Sun, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './button';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './language-switcher';

interface TopbarProps {
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
}

export function Topbar({ onToggleSidebar, isSidebarCollapsed }: TopbarProps) {
  const { t, direction } = useLanguage();
  const [user] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="h-24 border-b border-white/5 bg-[#0B0B0B]/80 backdrop-blur-xl sticky top-0 z-30 px-6 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-6 flex-1 max-w-2xl">
        <button
          onClick={onToggleSidebar}
          className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all border border-white/5"
        >
          {direction === 'rtl' ? (
            isSidebarCollapsed ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />
          ) : (
            isSidebarCollapsed ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />
          )}
        </button>

        <div className="relative group flex-1 hidden md:block">
          <Search className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 group-focus-within:text-primary transition-colors`} />
          <input
            type="text"
            placeholder={t('dashboard.search_placeholder') || 'Search everything...'}
            className={`w-full bg-neutral-900 border-2 border-transparent rounded-2xl h-14 ${direction === 'rtl' ? 'pr-14 pl-6 text-right' : 'pl-14 pr-6 text-left'} text-sm font-bold text-white focus:border-primary/50 focus:bg-neutral-800 transition-all outline-none placeholder:text-neutral-600 shadow-inner`}
          />
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6 ml-4">
        <div className="flex items-center gap-1 md:gap-2">
          <LanguageSwitcher />

          <Button variant="ghost" size="icon" onClick={toggleTheme} className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl hover:bg-white/5">
            {isDark ? <Sun className="w-5 h-5 md:w-6 md:h-6 text-amber-500" /> : <Moon className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
          </Button>

          <button className="relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-xl md:rounded-2xl hover:bg-white/5 text-neutral-500 hover:text-white transition-all border border-transparent hover:border-white/5">
            <Bell className="w-5 h-5 md:w-6 md:h-6" />
            <span className="absolute top-2 right-2 md:top-3 md:right-3 w-2.5 h-2.5 bg-red-600 rounded-full border-2 border-[#0B0B0B]" />
          </button>
        </div>

        <div className="h-10 w-[2px] bg-white/5 mx-1 md:mx-2" />

        <div className={`flex items-center gap-3 md:gap-4 ${direction === 'rtl' ? 'pl-1' : 'pr-1'}`}>
          <div className={`${direction === 'rtl' ? 'text-left' : 'text-right'} hidden lg:block`}>
            <p className="text-[14px] md:text-[15px] font-black text-white leading-none mb-1 whitespace-nowrap">{user.name || 'User Node'}</p>
            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-primary leading-none">
              {user.role?.replace('_', ' ') || 'Guest'}
            </p>
          </div>
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-image-purple flex items-center justify-center text-white font-black text-lg md:text-xl shadow-2xl shadow-purple-600/30 border-2 border-white/10 select-none transform hover:scale-105 transition-transform cursor-pointer">
            {user.name?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
