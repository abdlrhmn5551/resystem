import { Link } from 'react-router';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './button';
import { LanguageSwitcher } from './language-switcher';
import { useLanguage } from '../context/LanguageContext';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <nav className="sticky top-0 z-50 bg-[var(--background)]/80 backdrop-blur-lg border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-lg" />
            <span className="font-bold text-xl">{t('app.title')}</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/features" className="text-[var(--foreground)] hover:text-[var(--primary)] transition-colors">
              {t('nav.features') || 'Features'}
            </Link>
            <Link to="/pricing" className="text-[var(--foreground)] hover:text(--primary) transition-colors">
              {t('nav.pricing') || 'Pricing'}
            </Link>
            <Link to="/about" className="text-[var(--foreground)] hover:text(--primary) transition-colors">
              {t('nav.about') || 'About'}
            </Link>
            <Link to="/contact" className="text-[var(--foreground)] hover:text(--primary) transition-colors">
              {t('nav.contact') || 'Contact'}
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />
            <Link to="/login">
              <Button variant="ghost">{t('nav.login')}</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary">{t('nav.register')}</Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSwitcher />
            <button
              className="p-2"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-[var(--border)] animate-in slide-in-from-top duration-300">
            <div className="flex flex-col gap-4">
              <Link to="/features" className="text-[var(--foreground)] hover:text(--primary)" onClick={() => setIsOpen(false)}>
                {t('nav.features') || 'Features'}
              </Link>
              <Link to="/pricing" className="text-[var(--foreground)] hover:text(--primary)" onClick={() => setIsOpen(false)}>
                {t('nav.pricing') || 'Pricing'}
              </Link>
              <Link to="/about" className="text-[var(--foreground)] hover:text(--primary)" onClick={() => setIsOpen(false)}>
                {t('nav.about') || 'About'}
              </Link>
              <Link to="/contact" className="text-[var(--foreground)] hover:text(--primary)" onClick={() => setIsOpen(false)}>
                {t('nav.contact') || 'Contact'}
              </Link>
              <div className="flex flex-col gap-2 pt-4 border-t border-[var(--border)]">
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">{t('nav.login')}</Button>
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)}>
                  <Button variant="primary" className="w-full">{t('nav.register')}</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}