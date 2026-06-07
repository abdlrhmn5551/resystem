import { createBrowserRouter, Navigate } from 'react-router';

// Marketing Pages
import { Features } from './pages/features';
import { Pricing } from './pages/pricing';
import { About } from './pages/about';
import { Contact } from './pages/contact';
import { Login } from './pages/login';
import { Register } from './pages/register';
import { NotFound } from './pages/not-found';
import { DesignSystem } from './pages/design-system';

// Dashboard Pages
import { DashboardLayout } from './pages/dashboard/layout';
import { DashboardOverview } from './pages/dashboard/overview';
import { Orders } from './pages/dashboard/orders';
import { Products } from './pages/dashboard/products';
import { Categories } from './pages/dashboard/categories';
import { Inventory } from './pages/dashboard/inventory';
import { Employees } from './pages/dashboard/employees';
import { Roles } from './pages/dashboard/roles';
import { Branches } from './pages/dashboard/branches';
import { Reports } from './pages/dashboard/reports';
import { Settings } from './pages/dashboard/settings';
import { Profile } from './pages/dashboard/profile';
import { Notifications } from './pages/dashboard/notifications';
import { Shifts } from './pages/dashboard/shifts';
import { Tables } from './pages/dashboard/tables';
import { GenericPage } from './pages/dashboard/generic-page';

import { POSLogin } from './pages/pos/pos-login';
import { ShiftManagement } from './pages/pos/shift-management';
import { POSMain } from './pages/pos/pos-main';

// Public Menu Page
import { UserPOS as GuestMenu } from './pages/menu/guest-menu';

import {
  
  Users,
} from 'lucide-react';

export const router = createBrowserRouter([
  // Marketing Website
  {
    path: '/',
    element: <Navigate to="/menu" replace />,
  },
  {
    path: '/features',
    Component: Features,
  },
  {
    path: '/pricing',
    Component: Pricing,
  },
  {
    path: '/about',
    Component: About,
  },
  {
    path: '/contact',
    Component: Contact,
  },
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/register',
    Component: Register,
  },
  {
    path: '/design-system',
    Component: DesignSystem,
  },

  // Dashboard
  {
    path: '/dashboard',
    Component: DashboardLayout,
    children: [
      {
        index: true,
        Component: DashboardOverview,
      },
      {
        path: 'orders',
        Component: Orders,
      },
      {
        path: 'products',
        Component: Products,
      },
      {
        path: 'categories',
        Component: Categories,
      },
      {
        path: 'inventory',
        Component: Inventory,
      },
      {
        path: 'customers',
        element: (
          <GenericPage
            title="Customer Management"
            description="Manage your customer database and loyalty programs"
            icon={<Users className="w-16 h-16 text-[var(--primary)] mx-auto" />}
          />
        ),
      },
      {
        path: 'employees',
        Component: Employees,
      },
      {
        path: 'roles',
        Component: Roles,
      },
      {
        path: 'branches',
        Component: Branches,
      },
      {
        path: 'reports',
        Component: Reports,
      },
      {
        path: 'tables',
        Component: Tables,
      },
      {
        path: 'shifts',
        Component: Shifts,
      },
      {
        path: 'settings',
        Component: Settings,
      },
      {
        path: 'profile',
        Component: Profile,
      },
      {
        path: 'notifications',
        Component: Notifications,
      },
    ],
  },

  // POS System
  {
    path: '/pos',
    children: [
      {
        path: 'login',
        Component: POSLogin,
      },
      {
        path: 'shift',
        Component: ShiftManagement,
      },
      {
        path: 'terminal',
        Component: POSMain,
      },
    ],
  },

  // Public Digital Menu
  {
    path: '/menu',
    Component: GuestMenu,
  },
  {
    path: '/menu/table/:tableId',
    Component: GuestMenu,
  },

  // 404
  {
    path: '*',
    Component: NotFound,
  },
]);