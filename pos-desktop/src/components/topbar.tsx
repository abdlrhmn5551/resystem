import { Search, Bell, User, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './button';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './language-switcher';

export function Topbar() {
  const { t, direction } = useLanguage();
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  useEffect(() => {
    // Sync state if class changes externally
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-[var(--background)] border-b border-[var(--border)] px-6 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className={`absolute ${direction === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)]`} />
            <input
              type="text"
              placeholder={t('pos.search')}
              className={`w-full ${direction === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2 bg-[var(--muted)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          <Button variant="ghost" size="sm" onClick={toggleTheme} title={isDark ? 'Light Mode' : 'Dark Mode'}>
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          <Button variant="ghost" size="sm" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[var(--danger)] rounded-full" />
          </Button>

          <div className={`flex items-center gap-3 ${direction === 'rtl' ? 'pr-3 mr-2 border-r' : 'pl-3 ml-2 border-l'} border-[var(--border)]`}>
            <div className={`${direction === 'rtl' ? 'text-left' : 'text-right'}`}>
              <p className="text-sm font-medium">Abdelrahman</p>
              <p className="text-xs text-[var(--muted-foreground)]">Admin</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
