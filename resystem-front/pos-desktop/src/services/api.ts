import axios from 'axios';

// Base URL: target the local Laravel backend, or use environment config
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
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

export const apiServices = {
    // Sync the current order/cart to the backend
    syncOrder: async (cartData: any) => apiClient.post('/orders', cartData),
    // Optionally ping an endpoint to check backend stability
    healthCheck: async () => apiClient.get('/system/status')
};
