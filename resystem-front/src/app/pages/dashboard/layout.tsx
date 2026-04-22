import { Outlet } from 'react-router';
import { Sidebar } from '../../components/sidebar';
import { Topbar } from '../../components/topbar';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { direction } = useLanguage();

  return (
    <div className={`flex h-screen overflow-hidden bg-[#0B0B0B] transition-all duration-300 ${direction === 'rtl' ? 'flex-row-reverse text-right font-cairo' : 'text-left font-inter'}`}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Background Ambience */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[100px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-image-purple opacity-5 blur-[120px] rounded-full pointer-events-none -z-10" />

        <Topbar onToggleSidebar={() => setCollapsed(!collapsed)} isSidebarCollapsed={collapsed} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-[1600px] mx-auto min-h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
