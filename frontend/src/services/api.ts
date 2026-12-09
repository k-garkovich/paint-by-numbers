import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { store } from '../store';
import { clearAuth, setTokens } from '../store/slices/authSlice';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL
});

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };
let refreshRequest: Promise<{ token: string; refreshToken: string }> | null = null;

api.interceptors.request.use((config) => {
  const isAuthRequest = /\/auth\/(login|register|refresh)$/.test(config.url || '');
  const token = localStorage.getItem('token');
  if (token && !isAuthRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const isAuthRequest = /\/auth\/(login|register|refresh)$/.test(originalRequest?.url || '');

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthRequest) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        store.dispatch(clearAuth());
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      try {
        refreshRequest ??= axios.post(`${API_URL}/auth/refresh`, { refreshToken })
          .then((response) => response.data)
          .finally(() => { refreshRequest = null; });
        const tokens = await refreshRequest;
        store.dispatch(setTokens(tokens));
        originalRequest.headers.Authorization = `Bearer ${tokens.token}`;
        return api(originalRequest);
      } catch (refreshError) {
        store.dispatch(clearAuth());
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
