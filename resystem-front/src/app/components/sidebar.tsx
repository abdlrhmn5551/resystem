import { Link, useLocation } from 'react-router';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FolderTree,
  Boxes,
  Users,
  UserCog,
  Shield,
  Building2,
  BarChart3,
  Settings,
  User,
  Bell,
  History,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Sidebar({ collapsed = false, onToggle }: { collapsed?: boolean; onToggle?: () => void }) {
  const location = useLocation();
  const { t, direction } = useLanguage();

  const menuSections = [
    {
      title: null,
      items: [
        { icon: LayoutDashboard, label: t('nav.dashboard') || 'Dashboard', path: '/dashboard' },
        { icon: ShoppingCart, label: t('nav.orders') || 'Orders', path: '/dashboard/orders' },
      ]
    },
    {
      title: t('nav.catalog') || 'Catalog',
      items: [
        { icon: Package, label: t('nav.products') || 'Products', path: '/dashboard/products' },
        { icon: FolderTree, label: t('nav.categories') || 'Categories', path: '/dashboard/categories' },
        { icon: Boxes, label: t('nav.inventory') || 'Inventory', path: '/dashboard/inventory' },
      ]
    },
    {
      title: t('nav.management') || 'Management',
      items: [
        { icon: Users, label: t('nav.customers') || 'Customers', path: '/dashboard/customers' },
        { icon: UserCog, label: t('nav.employees') || 'Employees', path: '/dashboard/employees' },
        { icon: Shield, label: t('nav.roles') || 'Roles', path: '/dashboard/roles' },
        { icon: Building2, label: t('nav.branches') || 'Branches', path: '/dashboard/branches' },
      ]
    },
    {
      title: t('nav.system') || 'System',
      items: [
        { icon: BarChart3, label: t('nav.reports') || 'Reports', path: '/dashboard/reports' },
        { icon: History, label: 'Shifts', path: '/dashboard/shifts' },
        { icon: Settings, label: t('nav.settings') || 'Settings', path: '/dashboard/settings' },
        { icon: User, label: t('nav.profile') || 'Profile', path: '/dashboard/profile' },
        { icon: Bell, label: t('nav.notifications') || 'Notifications', path: '/dashboard/notifications' },
      ]
    }
  ];

  return (
    <aside
      className={`bg-[#0B0B0B] border-r ${direction === 'rtl' ? 'border-l border-r-0' : 'border-r'
        } border-white/5 h-screen sticky top-0 transition-all duration-500 flex flex-col ${collapsed ? 'w-24' : 'w-80'
        }`}
    >
      <div className="h-24 px-8 flex items-center justify-between border-b border-white/5">
        {!collapsed && (
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <span className="text-white font-black text-2xl italic">RS</span>
            </div>
            <span className="font-black text-xl tracking-tighter text-white">RESYSTEM</span>
          </div>
        )}
        {collapsed && (
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary/20 transform rotate-3">
            <span className="text-white font-black text-2xl italic">RS</span>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-8 space-y-10 scrollbar-hide">
        {menuSections.map((section, idx) => (
          <div key={idx} className="space-y-3">
            {!collapsed && section.title && (
              <h4 className="px-5 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600">
                {section.title}
              </h4>
            )}
            <div className="space-y-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 ${isActive
                      ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02] font-black'
                      : 'text-neutral-500 hover:bg-white/5 hover:text-white'
                      } ${collapsed ? 'justify-center mx-1' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={`w-6 h-6 flex-shrink-0 transition-transform duration-500 group-hover:scale-110 ${isActive ? 'text-white' : 'text-neutral-600 group-hover:text-primary'}`} />
                    {!collapsed && <span className="text-[15px] tracking-tight">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-6 border-t border-white/5 bg-[#0B0B0B]/50 backdrop-blur-sm">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-4 h-14 rounded-2xl hover:bg-white/5 text-neutral-500 hover:text-white transition-all duration-300 border border-transparent hover:border-white/5"
        >
          {collapsed ? (
            direction === 'rtl' ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />
          ) : (
            <>
              {direction === 'rtl' ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
              <span className="text-xs font-black uppercase tracking-widest">{t('nav.collapse') || 'Collapse'}</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
