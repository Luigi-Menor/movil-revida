import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL, TOKEN_KEYS } from '../constants';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync(TOKEN_KEYS.ACCESS);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    (res) => res,
    async (error) => {
        if (error.response?.status === 401) {
            await SecureStore.deleteItemAsync(TOKEN_KEYS.ACCESS);
            await SecureStore.deleteItemAsync(TOKEN_KEYS.USER);
        }
        return Promise.reject(error);
    },
);

export default apiClient;