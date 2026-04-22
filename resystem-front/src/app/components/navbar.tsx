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
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0B0B0B]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          <Link to="/" className="flex items-center gap-4 group">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 transform rotate-3 group-hover:rotate-0 transition-transform">
              <span className="text-white font-black text-lg italic">RS</span>
            </div>
            <span className="font-black text-xl tracking-tighter text-white">RESYSTEM</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-10">
            {[
              { label: t('nav.features') || 'Features', path: '/features' },
              { label: t('nav.pricing') || 'Pricing', path: '/pricing' },
              { label: t('nav.about') || 'About', path: '/about' },
              { label: t('nav.contact') || 'Contact', path: '/contact' },
            ].map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-sm font-black uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-6">
            <LanguageSwitcher />
            <Link to="/login">
              <Button variant="ghost" className="text-xs font-black tracking-widest uppercase">{t('nav.login')}</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="md" className="text-xs font-black tracking-widest uppercase rounded-full px-8 h-12">
                {t('nav.register')}
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
            <LanguageSwitcher />
            <button
              className="p-3 bg-white/5 rounded-xl text-neutral-400"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-8 border-t border-white/5 animate-in slide-in-from-top-4 duration-500">
            <div className="flex flex-col gap-6 px-2">
              {[
                { label: t('nav.features') || 'Features', path: '/features' },
                { label: t('nav.pricing') || 'Pricing', path: '/pricing' },
                { label: t('nav.about') || 'About', path: '/about' },
                { label: t('nav.contact') || 'Contact', path: '/contact' },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-lg font-black uppercase tracking-widest text-neutral-400 hover:text-white"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex flex-col gap-4 pt-8 border-t border-white/5">
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start text-sm uppercase font-black tracking-widest">{t('nav.login')}</Button>
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)}>
                  <Button variant="primary" className="w-full h-14 rounded-2xl text-sm uppercase font-black tracking-widest">{t('nav.register')}</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}