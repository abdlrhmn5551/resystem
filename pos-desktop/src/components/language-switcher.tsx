import { useLanguage } from '../context/LanguageContext';
import { Button } from './button';
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
    const { language, setLanguage } = useLanguage();

    return (
        <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
        >
            <Languages className="w-4 h-4 text-[var(--primary)]" />
            <span className="font-medium">
                {language === 'en' ? 'العربية' : 'English'}
            </span>
        </Button>
    );
}
