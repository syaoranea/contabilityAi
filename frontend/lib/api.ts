import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach access token ─────────────────
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('access_token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ── Response interceptor: unwrap envelope ────────────────────
api.interceptors.response.use(
    (res) => {
        // Unwrap { success, data, timestamp }
        if (res.data && 'data' in res.data) return { ...res, data: res.data.data };
        return res;
    },
    async (error) => {
        if (error.response?.status === 401 && typeof window !== 'undefined') {
            localStorage.removeItem('access_token');
            window.location.href = '/auth/login';
        }
        return Promise.reject(error);
    },
);

export default api;

// ── Auth ─────────────────────────────────────────────────────
export const authApi = {
    login: (email: string, password: string, totpCode?: string) =>
        api.post('/auth/login', { email, password, totpCode }),
    register: (name: string, email: string, password: string, tenantSlug = 'public') =>
        api.post('/auth/register', { name, email, password, tenantSlug }),
    enable2FA: () => api.post('/auth/2fa/enable'),
    confirm2FA: (totpCode: string) => api.post('/auth/2fa/confirm', { totpCode }),
};

// ── Declarations ─────────────────────────────────────────────
export const declarationsApi = {
    list: () => api.get('/declarations'),
    get: (id: string) => api.get(`/declarations/${id}`),
    create: (fiscalYear: number) => api.post('/declarations', { fiscalYear }),
    submit: (id: string) => api.post(`/declarations/${id}/submit`),
    approve: (id: string) => api.post(`/declarations/${id}/approve`),
};

// ── Simulator ─────────────────────────────────────────────────
export const simulatorApi = {
    calculate: (data: Record<string, number>) => api.post('/simulator/irpf', data),
};

// ── Users ─────────────────────────────────────────────────────
export const usersApi = {
    me: () => api.get('/users/me'),
};
