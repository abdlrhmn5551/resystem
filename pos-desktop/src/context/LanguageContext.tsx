import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

type Language = 'en' | 'ar';
type Direction = 'ltr' | 'rtl';

interface LanguageContextType {
    language: Language;
    direction: Direction;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
    en: {
        // General
        'app.title': 'ReSystem',
        'app.subtitle': 'Restaurant POS & Management',
        'nav.dashboard': 'Dashboard',
        'nav.pos': 'POS',
        'nav.menu': 'Menu',
        'nav.products': 'Products',
        'nav.categories': 'Categories',
        'nav.employees': 'Employees',
        'nav.roles': 'Roles',
        'nav.branches': 'Branches',
        'nav.reports': 'Reports',
        'nav.settings': 'Settings',
        'nav.inventory': 'Inventory',
        'nav.customers': 'Customers',
        'nav.profile': 'Profile',
        'nav.notifications': 'Notifications',
        'nav.login': 'Login',
        'nav.register': 'Register',
        'nav.collapse': 'Collapse',
        'nav.expand': 'Expand',
        'nav.features': 'Features',
        'nav.pricing': 'Pricing',
        'nav.about': 'About',
        'nav.contact': 'Contact',

        // Marketing
        'hero.title': 'The Next Generation of Restaurant Management',
        'hero.desc': 'Streamline your operations, boost your sales, and delight your customers with our all-in-one POS and Management system.',
        'hero.get_started': 'Get Started for Free',
        'hero.demo': 'View Demo',
        'features.title': 'Powerful Features',
        'features.desc': 'Everything you need to run your business efficiently.',
        'feat.fast': 'Lightning Fast',
        'feat.fast_desc': 'Process orders in milliseconds',
        'feat.secure': 'Secure & Reliable',
        'feat.secure_desc': 'Enterprise-grade security',
        'feat.analytics': 'Advanced Analytics',
        'feat.analytics_desc': 'Data-driven insights',
        'feat.support': '24/7 Support',
        'feat.support_desc': 'Always here to help',
        'feat.team': 'Team Management',
        'feat.team_desc': 'Manage staff efficiently',
        'feat.revenue': 'Increase Revenue',
        'feat.revenue_desc': 'Boost your sales by 30%',
        'feat.integration': 'Easy Integration',
        'feat.integration_desc': 'Connect with your tools',
        'feat.offline': 'Offline Mode',
        'feat.offline_desc': 'Works without internet',

        // Steps
        'steps.title': 'Get started in 3 simple steps',
        'step.1': 'Sign Up',
        'step.1_desc': 'Create your account in minutes',
        'step.2': 'Setup',
        'step.2_desc': 'Configure your menu and settings',
        'step.3': 'Launch',
        'step.3_desc': 'Start accepting orders immediately',

        // POS Detailed
        'pos.title': 'ReSystem Menu',
        'pos.wait_time': 'Average wait: 15-20 min',
        'pos.all_categories': 'All',
        'pos.search_placeholder': 'Search for dishes, drinks...',
        'pos.no_results': 'No results found',
        'pos.no_results_desc': 'Try searching for something else',
        'pos.add_to_order': 'Add to Order',
        'pos.product_desc': 'Freshly prepared with seasonal ingredients.',
        'pos.cart_title': 'Your Order',
        'pos.cart_empty': 'Your cart is empty',
        'pos.cart_empty_desc': 'Add some delicious items from the menu to get started.',
        'pos.selected_items': 'Selected Items',
        'pos.items': 'Items',
        'pos.coming_soon': 'Ordering system coming soon!',

        // Main POS (Cashier)
        'main_pos.branch': 'Main Branch',
        'main_pos.cashier': 'Cashier',
        'main_pos.shift_time': 'Shift Time',
        'main_pos.current_time': 'Current Time',
        'main_pos.categories_label': 'CATEGORIES',
        'main_pos.current_order': 'Current Order',
        'main_pos.no_items': 'No items in cart',
        'main_pos.select_products': 'Select products to add',
        'main_pos.discount': 'Discount',
        'main_pos.clear': 'Clear',
        'main_pos.tax': 'Tax',
        'main_pos.process_payment': 'Process Payment',
        'main_pos.total': 'Total',
        'main_pos.subtotal': 'Subtotal',

        // Dashboard
        'dash.overview': 'Overview',
        'dash.recent_orders': 'Recent Orders',
        'dash.revenue': 'Revenue',
        'dash.orders': 'Orders',
        'dash.avg_order': 'Avg Order',
        'dash.customers': 'Customers',

        // Management
        'manage.add': 'Add New',
        'manage.edit': 'Edit',
        'manage.delete': 'Delete',
        'manage.save': 'Save Changes',
        'manage.cancel': 'Cancel',
        'manage.status': 'Status',
        'manage.actions': 'Actions',
        'manage.create': 'Create',
        'manage.update': 'Update',

        // Products
        'products.title': 'Products',
        'products.desc': 'Manage your menu items',
        'products.add': 'Add Product',
        'products.create': 'Create New Product',
        'products.edit_title': 'Edit Product',
        'products.name_label': 'Product Name',
        'products.name_placeholder': 'e.g. Margherita Pizza',
        'products.category_label': 'Category',
        'products.select_category': 'Select Category',
        'products.price_label': 'Price ($)',
        'products.price_placeholder': '12.99',
        'products.stock_label': 'Stock Level',
        'products.stock_placeholder': '50',
        'products.status_label': 'Status',
        'products.status_active': 'Active',
        'products.status_inactive': 'Inactive',
        'products.search': 'Search products...',
        'products.sold': 'sold',
        'products.in_stock': 'in stock',
        'products.out_of_stock': 'Out of stock',
        'products.delete_confirm': 'Are you sure you want to delete this product?',

        // Categories
        'categories.title': 'Categories',
        'categories.desc': 'Organize your menu items',
        'categories.add': 'Add Category',
        'categories.create': 'Create New Category',
        'categories.edit_title': 'Edit Category',
        'categories.name_label': 'Category Name',
        'categories.name_placeholder': 'e.g. Main Dishes',
        'categories.desc_label': 'Description',
        'categories.desc_placeholder': 'e.g. Primary course meals',
        'categories.delete_confirm': 'Are you sure you want to delete this category?',

        // Orders
        'orders.title': 'Orders Management',
        'orders.desc': 'Track and manage all your orders',
        'orders.new': 'New Order',
        'orders.search': 'Search orders...',
        'orders.filters': 'Filters',
        'orders.all': 'All Orders',
        'orders.table_col': 'Table',
        'orders.items_col': 'Items',
        'orders.actions': 'Actions',
        'orders.table_prefix': 'Table',

        // Roles
        'roles.title': 'Roles & Permissions',
        'roles.desc': 'Define what each user group can access',
        'roles.user_roles': 'USER ROLES',
        'roles.custom': 'Create Custom Role',
        'roles.permissions_for': 'Permissions',
        'roles.users_assigned': 'Users Assigned',
        'roles.module_name': 'Module Name',
        'roles.read': 'read',
        'roles.write': 'write',
        'roles.delete': 'delete',
        'roles.manage': 'manage',
        'roles.management': 'Management',
        'roles.warning': 'Modifying these permissions will affect all users currently assigned to this role. Changes take effect on their next page reload.',

        // Employees
        'employees.title': 'Employees',
        'employees.desc': 'Manage your staff and access levels',
        'employees.add': 'Add Employee',
        'employees.create': 'Add New Employee',
        'employees.edit_title': 'Edit Employee',
        'employees.name_label': 'Full Name',
        'employees.email_label': 'Email Address',
        'employees.role_label': 'Role',
        'employees.select_role': 'Select Role',
        'employees.joined': 'Joined',

        // Branches
        'branches.title': 'Branch Management',
        'branches.desc': 'Manage your restaurant locations and staff assignment',
        'branches.add': 'Add New Branch',
        'branches.manager': 'Branch Manager',
        'branches.status_label': 'Status',
        'branches.open_now': 'Open Now',
        'branches.contact': 'Contact',
        'branches.shifts': 'Shifts',
        'branches.add_teaser': 'Add Branch',
        'branches.add_teaser_desc': 'Expand your restaurant chain',

        // Reports
        'reports.title': 'Reports & Analytics',
        'reports.desc': 'Monitor your restaurant performance and growth',
        'reports.last_30_days': 'Last 30 Days',
        'reports.export': 'Export Data',
        'reports.total_sales': 'Total Sales',
        'reports.total_orders': 'Total Orders',
        'reports.avg_order_value': 'Avg Order Value',
        'reports.active_customers': 'Active Customers',
        'reports.revenue_growth': 'Revenue Growth',
        'reports.this_week': 'This Week',
        'reports.sales_category': 'Sales by Category',
        'reports.order_volume': 'Order Volume per Day',
        'reports.revenue': 'Revenue',
        'reports.orders': 'Orders',

        // Settings
        'settings.title': 'Settings',
        'settings.desc': 'Configure your system preferences and business details',
        'settings.tabs.general': 'General',
        'settings.tabs.business': 'Business',
        'settings.tabs.appearance': 'Appearance',
        'settings.tabs.notifications': 'Notifications',
        'settings.tabs.security': 'Security',
        'settings.tabs.system': 'System',
        'settings.system_name': 'System Name',
        'settings.currency': 'Currency Symbol',
        'settings.language': 'Language',
        'settings.timezone': 'Timezone',
        'settings.interface_theme': 'Interface Theme',
        'settings.theme.light': 'Light Mode',
        'settings.theme.dark': 'Dark Mode',
        'settings.theme.system': 'System Default',
        'settings.primary_color': 'Primary Color',
        'settings.advanced_config': 'Advanced Configuration',
        'settings.advanced_desc': 'This section is currently being updated for the next version of the POS system.',

        // Auth
        'auth.welcome': 'Welcome Back',
        'auth.register_title': 'Create Account',
        'auth.login_desc': 'Sign in to your account',
        'auth.register_desc': 'Start your 14-day free trial',
        'auth.email': 'Email',
        'auth.password': 'Password',
        'auth.name': 'Full Name',
        'auth.forgot': 'Forgot password?',
        'auth.no_account': "Don't have an account?",
        'auth.have_account': 'Already have an account?',
        'auth.remember': 'Remember me',
        'auth.sign_in': 'Sign In',
        'auth.sign_up': 'Sign up',
        'auth.restaurant_name': 'Restaurant Name',
        'auth.your_name': 'Your Name',
        'auth.password_helper': 'At least 8 characters',
        'auth.terms': 'I agree to the Terms of Service and Privacy Policy',
        'auth.create_account': 'Create Account',

        // POS Auth & Shift
        'pos_auth.login_title': 'POS Login',
        'pos_auth.login_desc': 'Enter your credentials to access the POS system',
        'pos_auth.id_label': 'Employee ID or Email',
        'pos_auth.id_placeholder': 'employee@restaurant.com',
        'pos_auth.pin_label': 'PIN or Password',
        'pos_auth.pin_placeholder': '••••••••',
        'pos_auth.branch_label': 'Branch',
        'pos_auth.forgot_pin': 'Forgot PIN?',
        'shift.title': 'Start Your Shift',
        'shift.desc': 'Enter your details to begin',
        'shift.cash_label': 'Starting Cash Amount',
        'shift.start_time': 'Shift Start Time',
        'shift.date': 'Date',
        'shift.start_button': 'Start Shift',
    },
    ar: {
        // General
        'app.title': 'ري سيستم',
        'app.subtitle': 'نظام نقاط البيع وإدارة المطاعم',
        'nav.dashboard': 'لوحة التحكم',
        'nav.pos': 'نقطة البيع',
        'nav.menu': 'المنيو',
        'nav.products': 'المنتجات',
        'nav.categories': 'التصنيفات',
        'nav.employees': 'الموظفين',
        'nav.roles': 'الأدوار',
        'nav.branches': 'الفروع',
        'nav.reports': 'التقارير',
        'nav.settings': 'الإعدادات',
        'nav.inventory': 'المخزون',
        'nav.customers': 'العملاء',
        'nav.profile': 'الملف الشخصي',
        'nav.notifications': 'التنبيهات',
        'nav.login': 'تسجيل الدخول',
        'nav.register': 'إنشاء حساب',
        'nav.collapse': 'إغلاق',
        'nav.expand': 'فتح',
        'nav.features': 'المميزات',
        'nav.pricing': 'الأسعار',
        'nav.about': 'حولنا',
        'nav.contact': 'اتصل بنا',

        // Marketing
        'hero.title': 'الجيل القادم من إدارة المطاعم',
        'hero.desc': 'قم بتبسيط عملياتك، وزيادة مبيعاتك، وإرضاء عملائك من خلال نظام نقاط البيع والإدارة المتكامل.',
        'hero.get_started': 'ابدأ مجاناً',
        'hero.demo': 'مشاهدة العرض',
        'features.title': 'مميزات قوية',
        'features.desc': 'كل ما تحتاجه لإدارة عملك بكفاءة.',
        'feat.fast': 'سرعة البرق',
        'feat.fast_desc': 'معالجة الطلبات في أجزاء من الثانية',
        'feat.secure': 'آمن وموثوق',
        'feat.secure_desc': 'أمان على مستوى المؤسسات',
        'feat.analytics': 'تحليلات متقدمة',
        'feat.analytics_desc': 'رؤى مبنية على البيانات',
        'feat.support': 'دعم 24/7',
        'feat.support_desc': 'موجودون دائماً للمساعدة',
        'feat.team': 'إدارة الفريق',
        'feat.team_desc': 'إدارة الموظفين بكفاءة',
        'feat.revenue': 'زيادة الإيرادات',
        'feat.revenue_desc': 'عزز مبيعاتك بنسبة 30٪',
        'feat.integration': 'سهولة التكامل',
        'feat.integration_desc': 'اتصل بأدواتك المفضلة',
        'feat.offline': 'وضع عدم الاتصال',
        'feat.offline_desc': 'يعمل بدون إنترنت',

        // Steps
        'steps.title': 'ابدأ في 3 خطوات بسيطة',
        'step.1': 'إنشاء حساب',
        'step.1_desc': 'أنشئ حسابك في دقائق',
        'step.2': 'الإعداد',
        'step.2_desc': 'قم بتهيئة القائمة والإعدادات',
        'step.3': 'الانطلاق',
        'step.3_desc': 'ابدأ بقبول الطلبات فوراً',

        // POS
        'pos.cart': 'طلبك',
        'pos.checkout': 'إتمام الطلب',
        'pos.total': 'الإجمالي',
        'pos.subtotal': 'المجموع الفرعي',
        'pos.add_to_cart': 'إضافة للطلب',
        'pos.search': 'ابحث عن أطباق...',
        'pos.empty_cart': 'سلة التسوق فارغة',
        'pos.title': 'منيو ري سيستم',
        'pos.wait_time': 'متوسط الانتظار: 15-20 دقيقة',
        'pos.all_categories': 'الكل',
        'pos.search_placeholder': 'ابحث عن أطباق، مشروبات...',
        'pos.no_results': 'لم يتم العثور على نتائج',
        'pos.no_results_desc': 'حاول البحث عن شيء آخر',
        'pos.add_to_order': 'إضافة للطلب',
        'pos.product_desc': 'محضر طازجاً بمكونات موسمية.',
        'pos.cart_title': 'طلبك',
        'pos.cart_empty': 'سلة التسوق فارغة',
        'pos.cart_empty_desc': 'أضف بعض الأصناف اللذيذة من المنيو للبدء.',
        'pos.selected_items': 'الأصناف المختارة',
        'pos.items': 'أصناف',
        'pos.coming_soon': 'نظام الطلب قيد التطوير حالياً!',

        // Main POS (Cashier)
        'main_pos.branch': 'الفرع الرئيسي',
        'main_pos.cashier': 'الكاشير',
        'main_pos.shift_time': 'وقت الوردية',
        'main_pos.current_time': 'الوقت الحالي',
        'main_pos.categories_label': 'التصنيفات',
        'main_pos.current_order': 'الطلب الحالي',
        'main_pos.no_items': 'لا توجد أصناف في السلة',
        'main_pos.select_products': 'اختر المنتجات للإضافة',
        'main_pos.discount': 'خصم',
        'main_pos.clear': 'مسح',
        'main_pos.tax': 'الضريبة',
        'main_pos.process_payment': 'إتمام الدفع',
        'main_pos.total': 'الإجمالي',
        'main_pos.subtotal': 'المجموع الفرعي',

        // Dashboard
        'dash.title': 'نظرة عامة على لوحة التحكم',
        'dash.welcome': 'مرحباً بعودتك! إليك ما يحدث اليوم.',
        'dash.total_revenue': 'إجمالي الإيرادات',
        'dash.orders_count': 'الطلبات',
        'dash.customers_count': 'العملاء',
        'dash.avg_order_value': 'متوسط قيمة الطلب',
        'dash.revenue_week': 'إيرادات هذا الأسبوع',
        'dash.sales_category': 'المبيعات حسب التصنيف',
        'dash.recent_orders': 'الطلبات الأخيرة',
        'dash.order_id': 'معرف الطلب',
        'dash.customer': 'العميل',
        'dash.amount': 'المبلغ',
        'dash.status': 'الحالة',
        'dash.time': 'الوقت',
        'dash.completed': 'مكتمل',
        'dash.preparing': 'قيد التحضير',
        'dash.pending': 'قيد الانتظار',
        'dash.min_ago': 'منذ دقائق',

        // Management
        'manage.add': 'إضافة جديد',
        'manage.edit': 'تعديل',
        'manage.delete': 'حذف',
        'manage.save': 'حفظ التغييرات',
        'manage.cancel': 'إلغاء',
        'manage.status': 'الحالة',
        'manage.actions': 'الإجراءات',
        'manage.create': 'إنشاء',
        'manage.update': 'تحديث',

        // Products
        'products.title': 'المنتجات',
        'products.desc': 'إدارة عناصر القائمة الخاصة بك',
        'products.add': 'إضافة منتج',
        'products.create': 'إنشاء منتج جديد',
        'products.edit_title': 'تعديل المنتج',
        'products.name_label': 'اسم المنتج',
        'products.name_placeholder': 'مثال: بيتزا مارغريتا',
        'products.category_label': 'التصنيف',
        'products.select_category': 'اختر التصنيف',
        'products.price_label': 'السعر ($)',
        'products.price_placeholder': '12.99',
        'products.stock_label': 'مستوى المخزون',
        'products.stock_placeholder': '50',
        'products.status_label': 'الحالة',
        'products.status_active': 'نشط',
        'products.status_inactive': 'غير نشط',
        'products.search': 'البحث عن المنتجات...',
        'products.sold': 'مباع',
        'products.in_stock': 'متوفر',
        'products.out_of_stock': 'نفدت الكمية',
        'products.delete_confirm': 'هل أنت متأكد أنك تريد حذف هذا المنتج؟',

        // Categories
        'categories.title': 'التصنيفات',
        'categories.desc': 'تنظيم عناصر القائمة الخاصة بك',
        'categories.add': 'إضافة تصنيف',
        'categories.create': 'إنشاء تصنيف جديد',
        'categories.edit_title': 'تعديل التصنيف',
        'categories.name_label': 'اسم التصنيف',
        'categories.name_placeholder': 'مثال: الأطباق الرئيسية',
        'categories.desc_label': 'الوصف',
        'categories.desc_placeholder': 'مثال: وجبات الكورس الأساسي',
        'categories.delete_confirm': 'هل أنت متأكد أنك تريد حذف هذا التصنيف؟',

        // Orders
        'orders.title': 'إدارة الطلبات',
        'orders.desc': 'تتبع وإدارة جميع طلباتك',
        'orders.new': 'طلب جديد',
        'orders.search': 'البحث في الطلبات...',
        'orders.filters': 'عوامل التصفية',
        'orders.all': 'جميع الطلبات',
        'orders.table_col': 'الطاولة',
        'orders.items_col': 'العناصر',
        'orders.actions': 'الإجراءات',
        'orders.table_prefix': 'طاولة',

        // Roles
        'roles.title': 'الأدوار والصلاحيات',
        'roles.desc': 'تحديد ما يمكن لكل مجموعة مستخدمين الوصول إليه',
        'roles.user_roles': 'أدوار المستخدمين',
        'roles.custom': 'إنشاء دور مخصص',
        'roles.permissions_for': 'الصلاحيات',
        'roles.users_assigned': 'مستخدمين معينين',
        'roles.module_name': 'اسم الوحدة',
        'roles.read': 'قراءة',
        'roles.write': 'كتابة',
        'roles.delete': 'حذف',
        'roles.manage': 'إدارة',
        'roles.management': 'إدارة',
        'roles.warning': 'تعديل هذه الصلاحيات سيؤثر على جميع المستخدمين المعينين حالياً لهذا الدور. التغييرات ستُطبّق عند إعادة تحميل الصفحة القادمة.',

        // Employees
        'employees.title': 'الموظفين',
        'employees.desc': 'إدارة طاقم العمل ومستويات الوصول',
        'employees.add': 'إضافة موظف',
        'employees.create': 'إضافة موظف جديد',
        'employees.edit_title': 'تعديل الموظف',
        'employees.name_label': 'الاسم الكامل',
        'employees.email_label': 'البريد الإلكتروني',
        'employees.role_label': 'الدور',
        'employees.select_role': 'اختر الدور',
        'employees.joined': 'انضم',

        // Branches
        'branches.title': 'إدارة الفروع',
        'branches.desc': 'إدارة مواقع مطعمك وتعيين طاقم العمل',
        'branches.add': 'إضافة فرع جديد',
        'branches.manager': 'مدير الفرع',
        'branches.status_label': 'الحالة',
        'branches.open_now': 'مفتوح الآن',
        'branches.contact': 'تواصل',
        'branches.shifts': 'الورديات',
        'branches.add_teaser': 'إضافة فرع',
        'branches.add_teaser_desc': 'توسيع سلسلة مطاعمك',

        // Reports
        'reports.title': 'التقارير والتحليلات',
        'reports.desc': 'مراقبة أداء ونمو مطعمك',
        'reports.last_30_days': 'آخر 30 يوم',
        'reports.export': 'تصدير البيانات',
        'reports.total_sales': 'إجمالي المبيعات',
        'reports.total_orders': 'إجمالي الطلبات',
        'reports.avg_order_value': 'متوسط قيمة الطلب',
        'reports.active_customers': 'العملاء النشطين',
        'reports.revenue_growth': 'نمو الإيرادات',
        'reports.this_week': 'هذا الأسبوع',
        'reports.sales_category': 'المبيعات حسب التصنيف',
        'reports.order_volume': 'حجم الطلبات يومياً',
        'reports.revenue': 'الإيرادات',
        'reports.orders': 'الطلبات',

        // Settings
        'settings.title': 'الإعدادات',
        'settings.desc': 'تهيئة تفضيلات النظام وتفاصيل العمل',
        'settings.tabs.general': 'عام',
        'settings.tabs.business': 'العمل',
        'settings.tabs.appearance': 'المظهر',
        'settings.tabs.notifications': 'الإشعارات',
        'settings.tabs.security': 'الأمان',
        'settings.tabs.system': 'النظام',
        'settings.system_name': 'اسم النظام',
        'settings.currency': 'رمز العملة',
        'settings.language': 'اللغة',
        'settings.timezone': 'المنطقة الزمنية',
        'settings.interface_theme': 'مظهر الواجهة',
        'settings.theme.light': 'الوضع الفاتح',
        'settings.theme.dark': 'الوضع الداكن',
        'settings.theme.system': 'الوضع الافتراضي للنظام',
        'settings.primary_color': 'اللون الأساسي',
        'settings.advanced_config': 'إعدادات متقدمة',
        'settings.advanced_desc': 'هذا القسم قيد التحديث للإصدار القادم من نظام نقطة البيع.',

        // Auth
        'auth.welcome': 'مرحباً بعودتك',
        'auth.register_title': 'إنشاء حساب جديد',
        'auth.login_desc': 'تسجيل الدخول إلى حسابك',
        'auth.register_desc': 'ابدأ تجربتك المجانية لمدة 14 يوماً',
        'auth.email': 'البريد الإلكتروني',
        'auth.password': 'كلمة المرور',
        'auth.name': 'الاسم الكامل',
        'auth.forgot': 'نسيت كلمة المرور؟',
        'auth.no_account': 'ليس لديك حساب؟',
        'auth.have_account': 'لديك حساب بالفعل؟',
        'auth.remember': 'تذكرني',
        'auth.sign_in': 'تسجيل الدخول',
        'auth.sign_up': 'إنشاء حساب',
        'auth.restaurant_name': 'اسم المطعم',
        'auth.your_name': 'اسمك',
        'auth.password_helper': 'على الأقل 8 أحرف',
        'auth.terms': 'أوافق على شروط الخدمة وسياسة الخصوصية',
        'auth.create_account': 'إنشاء الحساب',

        // POS Auth & Shift
        'pos_auth.login_title': 'تسجيل دخول نقطة البيع',
        'pos_auth.login_desc': 'أدخل بياناتك للوصول إلى نظام نقطة البيع',
        'pos_auth.id_label': 'معرف الموظف أو البريد الإلكتروني',
        'pos_auth.id_placeholder': 'employee@restaurant.com',
        'pos_auth.pin_label': 'الرقم السري أو كلمة المرور',
        'pos_auth.pin_placeholder': '••••••••',
        'pos_auth.branch_label': 'الفرع',
        'pos_auth.forgot_pin': 'نسيت الرقم السري؟',
        'shift.title': 'بدء الوردية',
        'shift.desc': 'أدخل التفاصيل الخاصة بك للبدء',
        'shift.cash_label': 'مبلغ النقد الافتتاحي',
        'shift.start_time': 'وقت بدء الوردية',
        'shift.date': 'التاريخ',
        'shift.start_button': 'بدء الوردية',
    },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>(() => {
        return (localStorage.getItem('resystem_lang') as Language) || 'en';
    });

    const direction: Direction = language === 'ar' ? 'rtl' : 'ltr';

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem('resystem_lang', lang);
    };

    useEffect(() => {
        document.documentElement.dir = direction;
        document.documentElement.lang = language;

        // Set font based on language
        if (language === 'ar') {
            document.body.style.fontFamily = '"Cairo", sans-serif';
        } else {
            document.body.style.fontFamily = '"Inter", sans-serif';
        }
    }, [language, direction]);

    const t = (key: string): string => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, direction, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
