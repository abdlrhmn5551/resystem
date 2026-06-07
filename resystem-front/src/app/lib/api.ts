import axios from 'axios';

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

export interface Ingredient {
    id: string;
    name: string;
    unit: string;
    current_stock: number;
    min_stock_level: number;
    quantity_used?: number;
}

export interface Product {
    id: string;
    restaurant_id?: string;
    category_id: string;
    category?: string; // For display
    name: string;
    description?: string;
    price: number;
    stock: number;
    status: 'active' | 'inactive';
    image?: string;
    gallery?: string[];
    sold: number;
    optionGroups?: OptionGroup[];
    discount?: Discount;
    is_available?: boolean;
    ingredients?: Ingredient[];
}

export interface Category {
    id: string;
    restaurant_id?: string;
    name: string;
    description: string;
    slug?: string;
    icon?: string;
    is_active?: boolean;
}

export interface Employee {
    id: string;
    name: string;
    role: string;
    email: string;
    status: 'active' | 'inactive';
    joinedAt: string;
    pin?: string;
    phone?: string;
}

export interface Branch {
    id: string;
    name: string;
    address: string;
    status: 'active' | 'inactive';
    phone?: string;
    manager?: string;
}

export interface Order {
    id: string;
    order_number: string;
    customer_name?: string;
    total_price: number;
    status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
    type: 'dine_in' | 'takeaway' | 'delivery';
    items: any[];
    created_at: string;
}

// API Client
const API_BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000/api`;

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Interceptor for Auth
apiClient.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor for global error handling
apiClient.interceptors.response.use(
    response => response,
    error => {
        const message = error.response?.data?.message || error.message;
        console.error('API Error:', message);
        if (error.response?.status === 401 && !window.location.pathname.includes('/menu')) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const api = {
    auth: {
        login: async (data: any) => {
            const response = await apiClient.post('/auth/login', data);
            if (response.data.data.token) {
                localStorage.setItem('token', response.data.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.data.user));
            }
            return response.data;
        },
        register: (data: any) => apiClient.post('/auth/register', data),
        logout: () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return apiClient.post('/auth/logout');
        },
        me: () => apiClient.get('/auth/me'),
        posLogin: async (pin: string) => {
            const response = await apiClient.post('/auth/pos/login', { pin });
            if (response.data.data.token) {
                localStorage.setItem('token', response.data.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.data.user));
            }
            return response.data;
        }
    },
    products: {
        getAll: async () => {
            const response = await apiClient.get('/products');
            return response.data.data || response.data;
        },
        save: async (product: Partial<Product>) => {
            if (product.id) {
                const response = await apiClient.put(`/products/${product.id}`, product);
                return response.data.data;
            } else {
                const response = await apiClient.post('/products', product);
                return response.data.data;
            }
        },
        delete: async (id: string) => apiClient.delete(`/products/${id}`),
        uploadImage: async (file: File) => {
            const formData = new FormData();
            formData.append('image', file);
            const response = await apiClient.post('/products/upload-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data.data;
        },
    },
    categories: {
        getAll: async () => {
            const response = await apiClient.get('/categories');
            return response.data.data || response.data;
        },
        save: async (category: Partial<Category>) => {
            if (category.id) {
                const response = await apiClient.put(`/categories/${category.id}`, category);
                return response.data.data;
            } else {
                const response = await apiClient.post('/categories', category);
                return response.data.data;
            }
        },
        delete: async (id: string) => apiClient.delete(`/categories/${id}`),
    },
    employees: {
        getAll: async () => {
            const response = await apiClient.get('/employees');
            return response.data.data || response.data;
        },
        save: async (employee: Partial<Employee>) => {
            if (employee.id) {
                const response = await apiClient.put(`/employees/${employee.id}`, employee);
                return response.data.data;
            } else {
                const response = await apiClient.post('/employees', employee);
                return response.data.data;
            }
        },
        delete: async (id: string) => apiClient.delete(`/employees/${id}`),
    },
    branches: {
        getAll: async () => {
            const response = await apiClient.get('/branches');
            return response.data.data || response.data;
        },
        save: async (branch: Partial<Branch>) => {
            if (branch.id) {
                const response = await apiClient.put(`/branches/${branch.id}`, branch);
                return response.data.data;
            } else {
                const response = await apiClient.post('/branches', branch);
                return response.data.data;
            }
        },
        delete: async (id: string) => apiClient.delete(`/branches/${id}`),
    },
    orders: {
        getAll: async () => {
            const response = await apiClient.get('/orders');
            return response.data.data || response.data;
        },
        getById: async (id: string) => {
            const response = await apiClient.get(`/orders/${id}`);
            return response.data.data;
        },
        save: async (orderData: any) => {
            const response = await apiClient.post('/orders', orderData);
            return response.data.data;
        },
        updateStatus: async (id: string, status: string) => {
            const response = await apiClient.put(`/orders/${id}/status`, { status });
            return response.data.data;
        }
    },
    reports: {
        getSummary: async () => {
            const response = await apiClient.get('/reports/summary');
            return response.data.data;
        },
        getTopProducts: async () => {
            const response = await apiClient.get('/reports/top-products');
            return response.data.data;
        }
    },
    shifts: {
        start: (data: { opening_cash: number }) =>
            apiClient.post('/shifts/start', data).then(res => res.data.data),
        end: (data: { closing_cash: number }) =>
            apiClient.post('/shifts/end', data).then(res => res.data.data),
        current: () =>
            apiClient.get('/shifts/current').then(res => res.data.data),
        history: () =>
            apiClient.get('/shifts/history').then(res => res.data.data),
        dashboard: () =>
            apiClient.get('/dashboard/shifts').then(res => res.data.data),
    },
    guest: {
        getProducts: async () => {
            const response = await apiClient.get('/guest/products');
            return response.data.data;
        },
        getCategories: async () => {
            const response = await apiClient.get('/guest/categories');
            return response.data.data;
        },
        getOrder: async (id: string) => {
            const response = await apiClient.get(`/guest/orders/${id}`);
            return response.data.data;
        },
        saveOrder: async (orderData: any) => {
            const response = await apiClient.post('/guest/orders', orderData);
            return response.data.data;
        },
        updateOrder: async (id: string, orderData: any) => {
            const response = await apiClient.put(`/guest/orders/${id}`, orderData);
            return response.data.data;
        },
        deleteOrder: async (id: string) => {
            const response = await apiClient.delete(`/guest/orders/${id}`);
            return response.data.data;
        }
    },
    ingredients: {
        getAll: async () => {
            const response = await apiClient.get('/ingredients');
            return response.data.data;
        },
        create: async (data: Partial<Ingredient>) => {
            const response = await apiClient.post('/ingredients', data);
            return response.data.data;
        },
        update: async (id: string, data: Partial<Ingredient>) => {
            const response = await apiClient.put(`/ingredients/${id}`, data);
            return response.data.data;
        },
        delete: async (id: string) => apiClient.delete(`/ingredients/${id}`)
    },
    tables: {
        getAll: async () => {
            const response = await apiClient.get('/tables');
            return response.data.data || response.data;
        },
        save: async (table: any) => {
            if (table.id) {
                const response = await apiClient.put(`/tables/${table.id}`, table);
                return response.data.data;
            } else {
                const response = await apiClient.post('/tables', table);
                return response.data.data;
            }
        },
        delete: async (id: string) => apiClient.delete(`/tables/${id}`)
    }
};
