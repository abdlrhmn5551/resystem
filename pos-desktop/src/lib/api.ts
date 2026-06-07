// Types
export interface Option {
    id: string;
    name: string;
    priceModifier: number;
    ingredient_id?: string;
}

export interface OptionGroup {
    id: string;
    name: string;
    required: boolean;
    multiSelect: boolean;
    options: Option[];
}

export interface Discount {
    type: 'percentage' | 'fixed';
    value: number;
}

export interface Product {
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    status: 'active' | 'inactive';
    image?: string;
    sold: number;
    optionGroups?: OptionGroup[];
    discount?: Discount;
    ingredients?: any[];
}

export interface Category {
    id: string;
    name: string;
    description: string;
    icon?: string;
}

export interface Employee {
    id: string;
    name: string;
    role: string;
    email: string;
    status: 'active' | 'inactive';
    joinedAt: string;
}

export interface Branch {
    id: string;
    name: string;
    address: string;
    status: 'active' | 'inactive';
    manager: string;
}

// Helper to simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Local Storage Keys
const KEYS = {
    PRODUCTS: 'resystem_products',
    CATEGORIES: 'resystem_categories',
    EMPLOYEES: 'resystem_employees',
    BRANCHES: 'resystem_branches',
    ORDERS: 'resystem_orders',
};

// Initial Data
const INITIAL_DATA = {
    products: [
        {
            id: '1',
            name: 'Margherita Pizza',
            category: 'Main Dishes',
            price: 12.99,
            stock: 50,
            status: 'active',
            sold: 234,
            optionGroups: [
                {
                    id: 'og_1',
                    name: 'Size',
                    required: true,
                    multiSelect: false,
                    options: [
                        { id: 'opt_1', name: 'Medium', priceModifier: 0 },
                        { id: 'opt_2', name: 'Large', priceModifier: 4.00 },
                        { id: 'opt_3', name: 'Family', priceModifier: 8.00 }
                    ]
                },
                {
                    id: 'og_2',
                    name: 'Extra Toppings',
                    required: false,
                    multiSelect: true,
                    options: [
                        { id: 'opt_4', name: 'Extra Cheese', priceModifier: 1.50 },
                        { id: 'opt_5', name: 'Mushrooms', priceModifier: 1.00 },
                        { id: 'opt_6', name: 'Olives', priceModifier: 0.75 }
                    ]
                }
            ],
            discount: { type: 'percentage', value: 10 }
        },
        { id: '2', name: 'Caesar Salad', category: 'Appetizers', price: 8.99, stock: 30, status: 'active', sold: 156 },
        { id: '3', name: 'Chocolate Cake', category: 'Desserts', price: 6.50, stock: 15, status: 'active', sold: 89 },
        { id: '4', name: 'Coca Cola', category: 'Beverages', price: 2.50, stock: 100, status: 'active', sold: 456 },
    ] as Product[],
    categories: [
        { id: '1', name: 'Main Dishes', description: 'Primary course meals' },
        { id: '2', name: 'Appetizers', description: 'Starters and snacks' },
        { id: '3', name: 'Desserts', description: 'Sweet treats' },
        { id: '4', name: 'Beverages', description: 'Drinks and sodas' },
    ] as Category[],
    employees: [
        { id: '1', name: 'John Doe', role: 'Admin', email: 'john@example.com', status: 'active', joinedAt: '2024-01-15' },
        { id: '2', name: 'Jane Smith', role: 'Cashier', email: 'jane@example.com', status: 'active', joinedAt: '2024-02-20' },
    ] as Employee[],
    branches: [
        { id: '1', name: 'Main Branch', address: '123 Main St, City', status: 'active', manager: 'John Doe' },
        { id: '2', name: 'Downtown Branch', address: '456 Oak St, City', status: 'active', manager: 'Jane Smith' },
    ] as Branch[],
};

// Generic storage handlers
const getStorage = <T>(key: string, initial: T[]): T[] => {
    const data = localStorage.getItem(key);
    if (!data) {
        localStorage.setItem(key, JSON.stringify(initial));
        return initial;
    }
    return JSON.parse(data);
};

const setStorage = <T>(key: string, data: T[]) => {
    localStorage.setItem(key, JSON.stringify(data));
};

// API Mock
export const api = {
    products: {
        getAll: async () => {
            await delay();
            return getStorage(KEYS.PRODUCTS, INITIAL_DATA.products);
        },
        save: async (product: Partial<Product>) => {
            await delay();
            const products = getStorage(KEYS.PRODUCTS, INITIAL_DATA.products);
            if (product.id) {
                const index = products.findIndex(p => p.id === product.id);
                products[index] = { ...products[index], ...product } as Product;
            } else {
                const newProduct = { ...product, id: Math.random().toString(36).substr(2, 9), sold: 0 } as Product;
                products.push(newProduct);
            }
            setStorage(KEYS.PRODUCTS, products);
            return product;
        },
        delete: async (id: string) => {
            await delay();
            const products = getStorage(KEYS.PRODUCTS, INITIAL_DATA.products);
            setStorage(KEYS.PRODUCTS, products.filter(p => p.id !== id));
        },
    },
    categories: {
        getAll: async () => {
            await delay();
            return getStorage(KEYS.CATEGORIES, INITIAL_DATA.categories);
        },
        save: async (category: Partial<Category>) => {
            await delay();
            const categories = getStorage(KEYS.CATEGORIES, INITIAL_DATA.categories);
            if (category.id) {
                const index = categories.findIndex(c => c.id === category.id);
                categories[index] = { ...categories[index], ...category } as Category;
            } else {
                const newCategory = { ...category, id: Math.random().toString(36).substr(2, 9) } as Category;
                categories.push(newCategory);
            }
            setStorage(KEYS.CATEGORIES, categories);
            return category;
        },
        delete: async (id: string) => {
            await delay();
            const categories = getStorage(KEYS.CATEGORIES, INITIAL_DATA.categories);
            setStorage(KEYS.CATEGORIES, categories.filter(c => c.id !== id));
        },
    },
    employees: {
        getAll: async () => {
            await delay();
            return getStorage(KEYS.EMPLOYEES, INITIAL_DATA.employees);
        },
        save: async (employee: Partial<Employee>) => {
            await delay();
            const employees = getStorage(KEYS.EMPLOYEES, INITIAL_DATA.employees);
            if (employee.id) {
                const index = employees.findIndex(e => e.id === employee.id);
                employees[index] = { ...employees[index], ...employee } as Employee;
            } else {
                const newEmployee = { ...employee, id: Math.random().toString(36).substr(2, 9), joinedAt: new Date().toISOString().split('T')[0] } as Employee;
                employees.push(newEmployee);
            }
            setStorage(KEYS.EMPLOYEES, employees);
            return employee;
        },
    },
    branches: {
        getAll: async () => {
            await delay();
            return getStorage(KEYS.BRANCHES, INITIAL_DATA.branches);
        },
    },
};
