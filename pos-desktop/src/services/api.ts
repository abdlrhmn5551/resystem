import axios from 'axios';

// Base URL: target the local Laravel backend, or use environment config
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Intercept requests to append authentication tokens if any
apiClient.interceptors.request.use(config => {
    const token = localStorage.getItem('pos_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor for global error handling
apiClient.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            localStorage.removeItem('pos_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const apiServices = {
    auth: {
        login: async (credentials: any) => {
            const response = await apiClient.post('/auth/login', credentials);
            if (response.data.data.token) {
                localStorage.setItem('pos_token', response.data.data.token);
                localStorage.setItem('pos_user', JSON.stringify(response.data.data.user));
            }
            return response.data;
        },
        logout: () => {
            localStorage.removeItem('pos_token');
            localStorage.removeItem('pos_user');
            return apiClient.post('/auth/logout');
        }
    },
    products: {
        getAll: async () => {
            const response = await apiClient.get('/products');
            return response.data.data;
        }
    },
    categories: {
        getAll: async () => {
            const response = await apiClient.get('/categories');
            return response.data.data;
        }
    },
    orders: {
        syncOrder: async (orderData: any) => apiClient.post('/orders', orderData),
        getAll: async () => {
            const response = await apiClient.get('/orders');
            return response.data.data;
        },
        getPending: async () => {
            const response = await apiClient.get('/pos/orders/pending');
            return response.data.data;
        },
        accept: async (id: string) => apiClient.post(`/pos/orders/${id}/accept`),
        reject: async (id: string) => apiClient.post(`/pos/orders/${id}/reject`),
        status: async (id: string, status: string) => apiClient.post(`/pos/orders/${id}/status`, { status }),
    },
    cashDrawer: {
        start: async (data: any) => {
            const response = await apiClient.post('/cash-drawer/start', data);
            return response.data.data;
        },
        status: async () => {
            const response = await apiClient.get('/cash-drawer/status');
            return response.data.data;
        },
        withdraw: async (data: any) => apiClient.post('/cash-drawer/withdraw', data),
    },
    shifts: {
        start: async (data: any) => {
            const response = await apiClient.post('/shifts/start', data);
            return response.data.data;
        },
        end: async (data: any) => {
            const response = await apiClient.post('/shifts/end', data);
            return response.data.data;
        },
        current: async () => {
            const response = await apiClient.get('/shifts/current');
            return response.data.data;
        },
        history: async () => {
            const response = await apiClient.get('/shifts/history');
            return response.data.data;
        },
        dashboard: async () => {
            const response = await apiClient.get('/dashboard/shifts');
            return response.data.data;
        }
    },
    healthCheck: async () => apiClient.get('/up') // Laravel 11/12 default health check
};
