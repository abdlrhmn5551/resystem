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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Sidebar({ collapsed = false, onToggle }: { collapsed?: boolean; onToggle?: () => void }) {
  const location = useLocation();
  const { t, direction } = useLanguage();

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/dashboard' },
    { icon: ShoppingCart, label: t('nav.orders'), path: '/dashboard/orders' },
    { icon: Package, label: t('nav.products'), path: '/dashboard/products' },
    { icon: FolderTree, label: t('nav.categories'), path: '/dashboard/categories' },
    { icon: Boxes, label: t('nav.inventory'), path: '/dashboard/inventory' },
    { icon: Users, label: t('nav.customers'), path: '/dashboard/customers' },
    { icon: UserCog, label: t('nav.employees'), path: '/dashboard/employees' },
    { icon: Shield, label: t('nav.roles'), path: '/dashboard/roles' },
    { icon: Building2, label: t('nav.branches'), path: '/dashboard/branches' },
    { icon: BarChart3, label: t('nav.reports'), path: '/dashboard/reports' },
    { icon: Settings, label: t('nav.settings'), path: '/dashboard/settings' },
    { icon: User, label: t('nav.profile'), path: '/dashboard/profile' },
    { icon: Bell, label: t('nav.notifications'), path: '/dashboard/notifications' },
  ];

  return (
    <aside
      className={`bg-[var(--sidebar)] border-r ${direction === 'rtl' ? 'border-l border-r-0' : 'border-r'
        } border-[var(--sidebar-border)] h-screen sticky top-0 transition-all duration-300 flex flex-col ${collapsed ? 'w-16' : 'w-64'
        }`}
    >
      <div className="p-4 border-b border-[var(--sidebar-border)] flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-lg" />
            <span className="font-bold">{t('app.title')}</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-lg mx-auto" />
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all ${isActive
                ? 'bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)]'
                : 'text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]'
                } ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="text-sm">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-[var(--sidebar-border)]">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg hover:bg-[var(--sidebar-accent)] transition-all"
        >
          {collapsed ? (
            direction === 'rtl' ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />
          ) : (
            direction === 'rtl' ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />
          )}
          {!collapsed && <span className="text-sm">{collapsed ? t('nav.expand') : t('nav.collapse')}</span>}
        </button>
      </div>
    </aside>
  );
}
