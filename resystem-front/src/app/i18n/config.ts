import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
    en: {
        translation: {
            common: {
                welcome: 'Welcome to ReSystem',
                login: 'Login',
                register: 'Register',
                logout: 'Logout',
                save: 'Save Changes',
                cancel: 'Cancel',
                delete: 'Delete',
                search: 'Search...',
            },
            dashboard: {
                title: 'Dashboard',
                overview: 'Overview',
                total_revenue: 'Total Revenue',
                orders_count: 'Total Orders',
            },
            pos: {
                title: 'Point of Sale',
                start_shift: 'Start Shift',
                process_payment: 'Process Payment',
            }
        }
    },
    ar: {
        translation: {
            common: {
                welcome: 'مرحباً بك في ريسستم',
                login: 'تسجيل الدخول',
                register: 'إنشاء حساب',
                logout: 'تسجيل الخروج',
                save: 'حفظ التغييرات',
                cancel: 'إلغاء',
                delete: 'حذف',
                search: 'بحث...',
            },
            dashboard: {
                title: 'لوحة التحكم',
                overview: 'نظرة عامة',
                total_revenue: 'إجمالي الإيرادات',
                orders_count: 'إجمالي الطلبات',
            },
            pos: {
                title: 'نقطة البيع',
                start_shift: 'بدء الوردية',
                process_payment: 'إتمام الدفع',
            }
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
        detection: {
            order: ['localStorage', 'cookie', 'navigator'],
            caches: ['localStorage', 'cookie'],
        }
    });

export default i18n;
