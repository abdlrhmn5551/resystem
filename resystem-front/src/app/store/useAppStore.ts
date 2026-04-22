import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
    theme: 'light' | 'dark' | 'system';
    language: 'en' | 'ar';
    direction: 'ltr' | 'rtl';
    isSidebarCollapsed: boolean;

    setTheme: (theme: AppState['theme']) => void;
    setLanguage: (lang: AppState['language']) => void;
    toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            theme: 'dark',
            language: 'en',
            direction: 'ltr',
            isSidebarCollapsed: false,

            setTheme: (theme) => set({ theme }),
            setLanguage: (lang) => set({
                language: lang,
                direction: lang === 'ar' ? 'rtl' : 'ltr'
            }),
            toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
        }),
        {
            name: 'resystem-app-storage',
        }
    )
);
