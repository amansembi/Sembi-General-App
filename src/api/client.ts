import axios from 'axios';
import { API_BASE_URL } from '../constants';
import { useAuthStore } from '../store';
import { runLogoutCallbacks } from '../utils/authCallbacks';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
apiClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Handle token expiry / auth errors
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout();
            runLogoutCallbacks();
        }
        return Promise.reject(error);
    }
);

// ─── Auth API ─────────────────────────────────────
export const authAPI = {
    register: (data: { name: string; email?: string; mobile?: string; password: string }) =>
        apiClient.post('/auth/register', data),
    login: (identifier: string, password: string) =>
        apiClient.post('/auth/login', { identifier, password }),
    logout: (refreshToken: string) =>
        apiClient.post('/auth/logout', { refreshToken }),
};

// ─── Category API ─────────────────────────────────
export const categoryAPI = {
    getAll: () => apiClient.get('/categories'),
    getProducts: (categoryId: string) => apiClient.get(`/categories/${categoryId}/products`),
};

// ─── Product API ──────────────────────────────────
export const productAPI = {
    getAll: (params?: { categoryId?: string; search?: string; page?: number; limit?: number }) =>
        apiClient.get('/products', { params }),
    getById: (id: string) => apiClient.get(`/products/${id}`),
};

// ─── Cart API ─────────────────────────────────────
export const cartAPI = {
    getCart: () => apiClient.get('/cart'),
    addItem: (productId: string, quantity: number) =>
        apiClient.post('/cart/items', { productId, quantity }),
    updateItem: (itemId: string, quantity: number) =>
        apiClient.patch(`/cart/items/${itemId}`, { quantity }),
    removeItem: (itemId: string) => apiClient.delete(`/cart/items/${itemId}`),
    clearCart: () => apiClient.delete('/cart/clear'),
};

// ─── Order API ────────────────────────────────────
export const orderAPI = {
    placeOrder: (addressId: string, notes?: string) =>
        apiClient.post('/orders', { addressId, notes }),
    getMyOrders: () => apiClient.get('/orders'),
    getOrderById: (id: string) => apiClient.get(`/orders/${id}`),
};

// ─── User API ─────────────────────────────────────
export const userAPI = {
    getProfile: () => apiClient.get('/users/me'),
    updateProfile: (data: { name?: string; email?: string; mobile?: string }) =>
        apiClient.put('/users/me', data),
    getAddresses: () => apiClient.get('/users/me/addresses'),
    addAddress: (data: object) => apiClient.post('/users/me/addresses', data),
    deleteAddress: (id: string) => apiClient.delete(`/users/me/addresses/${id}`),
};

export default apiClient;
